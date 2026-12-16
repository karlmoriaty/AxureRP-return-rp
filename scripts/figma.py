#!/usr/bin/env python3
"""figma.py — Figma 节点 JSON → axvg spec.json（纯标准库，不联网、不接触 PAT）

输入（自动识别）：
  - Figma REST:  GET /v1/files/:key/nodes?ids=... 的 {"nodes": {"<id>": {"document": {...}}}}
  - Figma REST:  GET /v1/files/:key 的 {"document": {...}}
  - 裸节点 / 节点数组（插件导出或手工裁剪的 frame 子树）

输出：axvg 规格 spec.json（frames[].children 为扁平绝对坐标 rect/circle/hline/text/line/image），
可直接交给 `node scripts/axvg.mjs build <spec.json> -o page.axvg.json` 编译为剪贴板 JSON。

用法：
  python3 scripts/figma.py <figma.json> -o <out.spec.json> [--frame <id|name>] [--list]
                           [--all-frames] [--scale 1] [--images <sidecar.json>]

降级策略（全部写入 warnings，绝不静默丢信息）：
  - 线性/径向渐变栅格化为位图（image 子节点，圆角与描边一并烘焙）；角向/菱形渐变、
    色标不足或无渐变轴时退回首个色标
  - 渐变位图不承载阴影，阴影丢弃并告警；alpha/opacity < 1 在纯色下丢弃透明度；rotation 忽略
  - VECTOR / BOOLEAN_OPERATION / STAR / POLYGON / SLICE 跳过
  - IMAGE fill 需 --images sidecar（{imageRef: base64}）否则灰色占位
  - 字体统一 Inter 四档（400/500/600/700），Figma 600 由 axvg 编码为 500
  - 文本保留 lineHeight（px 行框，lineHeightUnit=AUTO 时不指定）与 letterSpacing（px，可为负）；
    无法解析的值忽略并告警
"""
import argparse
import base64
import hashlib
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gradient_raster import rasterize  # noqa: E402

FRAME_TYPES = {"FRAME", "COMPONENT", "COMPONENT_SET", "INSTANCE", "SECTION"}
CONTAINER_TYPES = FRAME_TYPES | {"GROUP"}
UNDRAWABLE = {"VECTOR", "BOOLEAN_OPERATION", "STAR", "POLYGON", "SLICE", "ELLIPSE_ARC"}
WEIGHTS = (400, 500, 600, 700)


def fail(msg):
    sys.stderr.write("ERROR: %s\n" % msg)
    sys.exit(1)


def load_json(path):
    try:
        with open(path, "r", encoding="utf-8") as f:
            return json.load(f)
    except OSError as exc:
        fail("无法读取 %s: %s" % (path, exc))
    except ValueError as exc:
        fail("%s 不是合法 JSON: %s" % (path, exc))


def hex_color(color, opacity=1.0, ctx=None, where=""):
    if not isinstance(color, dict):
        return None
    r = int(round(max(0.0, min(1.0, float(color.get("r", 0)))) * 255))
    g = int(round(max(0.0, min(1.0, float(color.get("g", 0)))) * 255))
    b = int(round(max(0.0, min(1.0, float(color.get("b", 0)))) * 255))
    alpha = float(color.get("a", 1)) * float(opacity if opacity is not None else 1)
    if alpha < 0.999 and ctx is not None:
        ctx["warnings"].append("%s: 颜色透明度 %.2f 已丢弃（Axure 剪贴板仅支持 6 位十六进制）" % (where, alpha))
    return "#%02X%02X%02X" % (r, g, b)


def gradient_stops(paint, opacity):
    """色标归一化：alpha = color.a × paint.opacity，保留到位图（不告警）。"""
    if not isinstance(opacity, (int, float)):
        opacity = 1.0
    out = []
    for stop in paint.get("gradientStops") or []:
        if not isinstance(stop, dict):
            continue
        position = stop.get("position")
        if not isinstance(position, (int, float)):
            continue
        rgb = hex_color(stop.get("color"), 1)
        if not rgb:
            continue
        alpha = float((stop.get("color") or {}).get("a", 1) or 1) * float(opacity)
        out.append({"offset": float(position), "color": rgb, "alpha": min(max(alpha, 0.0), 1.0)})
    return out


def paint_to_fill(paint, ctx, where, gradients=False):
    if not isinstance(paint, dict) or paint.get("visible") is False:
        return None
    ptype = paint.get("type")
    opacity = paint.get("opacity", 1)
    if ptype == "SOLID":
        color = hex_color(paint.get("color"), opacity, ctx, where)
        return {"kind": "solid", "color": color} if color else None
    if ptype == "IMAGE":
        return {"kind": "image", "ref": paint.get("imageRef") or paint.get("imageHash")}
    if isinstance(ptype, str) and ptype.startswith("GRADIENT_"):
        if gradients and ptype in ("GRADIENT_LINEAR", "GRADIENT_RADIAL"):
            handles = paint.get("gradientHandlePositions") or []
            stops = gradient_stops(paint, opacity)
            if len(stops) >= 2 and len(handles) >= 2 and all(isinstance(h, dict) for h in handles[:2]):
                first, second = handles[0], handles[1]
                values = [first.get("x"), first.get("y"), second.get("x"), second.get("y")]
                if all(isinstance(v, (int, float)) for v in values):
                    return {"kind": "gradient", "gradient": {
                        "type": "linear" if ptype == "GRADIENT_LINEAR" else "radial",
                        "stops": stops,
                        "from": {"x": float(values[0]), "y": float(values[1])},
                        "to": {"x": float(values[2]), "y": float(values[3])},
                    }}
        stops = paint.get("gradientStops") or []
        color = hex_color(stops[0].get("color"), opacity, ctx, where) if stops else "#CCCCCC"
        ctx["warnings"].append("%s: 渐变（%s）仅取首个色标 → %s" % (where, ptype, color))
        return {"kind": "solid", "color": color}
    return None


def pick_background(fills, ctx, where, gradients=False):
    for paint in fills or []:
        res = paint_to_fill(paint, ctx, where, gradients)
        if res:
            return res
    return None


def gradient_fallback(fill):
    stops = ((fill or {}).get("gradient") or {}).get("stops") or []
    return (stops[0].get("color") if stops else None) or "#CCCCCC"


def gradient_corners(node, ctx, where):
    corners = corners_of(node, ctx["scale"])
    if isinstance(corners, list):
        if len(set(corners)) > 1:
            ctx["warnings"].append("%s: 四角圆角不一致，已按最大圆角 %.2f 栅格化" % (where, max(corners)))
        return max(corners)
    return float(corners or 0)


def border_of(node, scale, ctx, where):
    for paint in node.get("strokes") or []:
        res = paint_to_fill(paint, ctx, where)
        if not res:
            continue
        thickness = float(node.get("strokeWeight", 0) or 0) * scale
        if thickness <= 0:
            continue
        color = res.get("color")
        if not color:
            ctx["warnings"].append("%s: 描边非纯色，已跳过边框" % where)
            return None
        return {"color": color, "thickness": round(thickness, 2)}
    return None


def corners_of(node, scale):
    radii = node.get("rectangleCornerRadii")
    if isinstance(radii, list) and len(radii) == 4:
        values = [round(float(v or 0) * scale, 2) for v in radii]
        return values if any(values) else 0
    radius = node.get("cornerRadius")
    if isinstance(radius, (int, float)) and radius > 0:
        return round(radius * scale, 2)
    return 0


def shadows_of(node, scale):
    out = []
    for effect in node.get("effects") or []:
        if not isinstance(effect, dict) or effect.get("visible") is False:
            continue
        etype = effect.get("type")
        if etype not in ("DROP_SHADOW", "INNER_SHADOW"):
            continue
        color = effect.get("color") or {}
        offset = effect.get("offset") or {}
        out.append({
            "type": "inner" if etype == "INNER_SHADOW" else "outer",
            "color": hex_color(color, 1),
            "opacity": round(float(color.get("a", 1)), 3),
            "blur": round(float(effect.get("radius", 0) or 0) * scale, 2),
            "x": round(float(offset.get("x", 0) or 0) * scale, 2),
            "y": round(float(offset.get("y", 0) or 0) * scale, 2),
            "spread": round(float(effect.get("spread", 0) or 0) * scale, 2),
        })
    return out


def weight_of(style):
    raw = style.get("fontWeight")
    if isinstance(raw, str):
        mapping = {"thin": 100, "extralight": 200, "light": 300, "regular": 400, "normal": 400,
                   "medium": 500, "semibold": 600, "bold": 700, "extrabold": 800, "black": 900}
        raw = mapping.get(raw.replace(" ", "").lower(), 400)
    try:
        value = float(raw if raw is not None else 400)
    except (TypeError, ValueError):
        value = 400
    return min(WEIGHTS, key=lambda w: abs(w - value))


def align_of(style):
    raw = style.get("textAlignHorizontal")
    return {"CENTER": "center", "RIGHT": "right"}.get(raw, "left")


def node_name(node):
    name = node.get("name")
    return str(name) if name else str(node.get("type") or "node")


def number_of(value):
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        return None
    return float(value)


def text_metrics_of(style, font_size, scale, ctx, where):
    """读取行高（px 行框）与字距（px，可为负）；不可解析的值忽略并告警。"""
    metrics = {}
    unit = style.get("lineHeightUnit")
    height = None
    if unit != "AUTO":
        px = number_of(style.get("lineHeightPx"))
        if px is not None and px > 0:
            height = px
        else:
            percent = number_of(style.get("lineHeightPercent"))
            if percent is not None and percent > 0:
                height = font_size * percent / 100.0
            elif style.get("lineHeightPx") is not None or style.get("lineHeightPercent") is not None:
                ctx["warnings"].append("%s: 行高无法解析（%r），已忽略" % (where, style.get("lineHeightPx", style.get("lineHeightPercent"))))
    if height is not None and height > 0:
        metrics["lineHeight"] = round(height * scale, 2)
    raw = style.get("letterSpacing")
    if raw is not None:
        spacing = number_of(raw)
        if spacing is None:
            ctx["warnings"].append("%s: 字距无法解析（%r），已忽略" % (where, raw))
        elif spacing != 0:
            metrics["letterSpacing"] = round(spacing * scale, 2)
    return metrics


def emit_text(node, box, ctx, out):
    where = node_name(node)
    style = node.get("style") or {}
    content = node.get("characters") or ""
    if not content.strip():
        ctx["empty"] += 1
        return
    fill = pick_background(node.get("fills"), ctx, where)
    color = (fill or {}).get("color") or "#333333"
    font_size = float(style.get("fontSize", 14) or 14)
    size = font_size * ctx["scale"]
    item = {
        "kind": "text", "name": where, "content": content,
        "x": ctx["px"](box), "y": ctx["py"](box),
        "w": ctx["sw"](box), "h": ctx["sh"](box),
        "size": round(size, 2), "weight": weight_of(style),
        "align": align_of(style), "color": color,
    }
    item.update(text_metrics_of(style, font_size, ctx["scale"], ctx, where))
    out.append(item)
    ctx["text"] += 1


def emit_image(node, box, fill, ctx, out):
    where = node_name(node)
    ref = (fill or {}).get("ref")
    payload = ctx["sidecar"].get(ref) if ref else None
    if not payload:
        ctx["images_degraded"] += 1
        ctx["warnings"].append("%s: 图片填充缺少 sidecar 数据（--images），已用 #E5E5E5 占位" % where)
        out.append({"kind": "rect", "name": where + "（图片占位）", "x": ctx["px"](box), "y": ctx["py"](box),
                    "w": ctx["sw"](box), "h": ctx["sh"](box), "fill": "#E5E5E5"})
        return
    if payload.startswith("data:"):
        payload = payload.split(",", 1)[1]
    raw = base64.b64decode(payload)
    key = hashlib.sha1(raw).hexdigest()
    ctx["spec_images"][key] = payload
    out.append({
        "kind": "image", "name": where, "imageKey": key,
        "x": ctx["px"](box), "y": ctx["py"](box),
        "w": ctx["sw"](box), "h": ctx["sh"](box),
    })
    ctx["images"] += 1


def emit_gradient(node, box, fill, ctx, out, ellipse=False, corners=0.0, border=None):
    """把渐变栅格化成位图（圆角/描边一并烘焙），以 image 子节点输出。失败返回 False。"""
    where = node_name(node)
    gradient = (fill or {}).get("gradient") or {}
    w = ctx["sw"](box)
    h = ctx["sh"](box)
    start = gradient.get("from") or {}
    end = gradient.get("to") or {}
    px_gradient = {
        "type": gradient.get("type"),
        "stops": gradient.get("stops") or [],
        "from": {"x": float(start.get("x", 0) or 0) * w, "y": float(start.get("y", 0) or 0) * h},
        "to": {"x": float(end.get("x", 0) or 0) * w, "y": float(end.get("y", 0) or 0) * h},
    }
    payload = rasterize(px_gradient, w, h, corners=corners, border=border, ellipse=ellipse)
    if not payload:
        ctx["warnings"].append("%s: 渐变无法栅格化（色标/渐变轴无效），已退回首个色标" % where)
        return False
    key = hashlib.sha1(payload).hexdigest()
    ctx["spec_images"][key] = base64.b64encode(payload).decode("ascii")
    out.append({"kind": "image", "name": where + "（渐变）", "imageKey": key,
                "x": ctx["px"](box), "y": ctx["py"](box), "w": w, "h": h})
    if any(isinstance(e, dict) and e.get("visible") is not False
           and e.get("type") in ("DROP_SHADOW", "INNER_SHADOW") for e in node.get("effects") or []):
        ctx["warnings"].append("%s: 阴影已丢弃（渐变以位图输出）" % where)
    ctx["gradients"] += 1
    return True


def emit(node, ctx, out):
    if not isinstance(node, dict):
        return
    if node.get("visible") is False:
        ctx["hidden"] += 1
        return
    ntype = node.get("type")
    where = node_name(node)
    if ntype in UNDRAWABLE:
        ctx["vectors"] += 1
        ctx["warnings"].append("%s: 类型 %s 暂不支持，已跳过" % (where, ntype))
        return
    box = node.get("absoluteBoundingBox")
    if not isinstance(box, dict) or "x" not in box or "width" not in box:
        for child in node.get("children") or []:
            emit(child, ctx, out)
        return
    if abs(float(node.get("rotation", 0) or 0)) > 0.5:
        ctx["warnings"].append("%s: 旋转 %.1f° 已忽略（按轴对齐输出）" % (where, float(node.get("rotation"))))
    w = ctx["sw"](box)
    h = ctx["sh"](box)
    x = ctx["px"](box)
    y = ctx["py"](box)

    if ntype in CONTAINER_TYPES:
        fill = pick_background(node.get("fills"), ctx, where, gradients=True)
        if fill and fill["kind"] == "image":
            emit_image(node, box, fill, ctx, out)
        elif fill and fill["kind"] == "gradient" and w > 0 and h > 0:
            if not emit_gradient(node, box, fill, ctx, out, corners=gradient_corners(node, ctx, where)):
                out.append({"kind": "rect", "name": where, "x": x, "y": y, "w": w, "h": h,
                            "fill": gradient_fallback(fill), "corners": corners_of(node, ctx["scale"]),
                            **({"shadows": shadows_of(node, ctx["scale"])} if node.get("effects") else {})})
        elif fill and w > 0 and h > 0:
            out.append({"kind": "rect", "name": where, "x": x, "y": y, "w": w, "h": h,
                        "fill": fill["color"], "corners": corners_of(node, ctx["scale"]),
                        **({"shadows": shadows_of(node, ctx["scale"])} if node.get("effects") else {})})
        for child in node.get("children") or []:
            emit(child, ctx, out)
        return

    if ntype == "TEXT":
        emit_text(node, box, ctx, out)
        return
    if ntype == "LINE":
        color = "#565656"
        for paint in node.get("strokes") or []:
            res = paint_to_fill(paint, ctx, where)
            if res and res.get("color"):
                color = res["color"]
                break
        thickness = round(max(float(node.get("strokeWeight", 1) or 1) * ctx["scale"], 0.5), 2)
        if abs(h) < 1.0:
            out.append({"kind": "hline", "name": where, "x": x, "y": y, "w": w,
                        "thickness": thickness, "color": color})
        else:
            out.append({"kind": "line", "name": where,
                        "x1": x, "y1": y, "x2": x + w, "y2": y + h,
                        "thickness": thickness, "color": color})
        return
    if ntype == "ELLIPSE":
        fill = pick_background(node.get("fills"), ctx, where, gradients=True)
        border = border_of(node, ctx["scale"], ctx, where)
        if fill and fill["kind"] == "gradient":
            if emit_gradient(node, box, fill, ctx, out, ellipse=True, border=border):
                return
        if not fill and not border:
            ctx["empty"] += 1
            return
        child = {"kind": "circle", "name": where, "x": x, "y": y, "w": w, "h": h}
        if fill and fill["kind"] == "solid":
            child["fill"] = fill["color"]
        elif fill and fill["kind"] == "gradient":
            child["fill"] = gradient_fallback(fill)
        if border:
            child["border"] = border
        out.append(child)
        return
    if ntype == "RECTANGLE":
        fill = pick_background(node.get("fills"), ctx, where, gradients=True)
        border = border_of(node, ctx["scale"], ctx, where)
        shadows = shadows_of(node, ctx["scale"])
        if fill and fill["kind"] == "image":
            emit_image(node, box, fill, ctx, out)
            return
        if fill and fill["kind"] == "gradient":
            if emit_gradient(node, box, fill, ctx, out,
                             corners=gradient_corners(node, ctx, where), border=border):
                return
        if not fill and not border and not shadows:
            ctx["empty"] += 1
            return
        child = {"kind": "rect", "name": where, "x": x, "y": y, "w": w, "h": h,
                 "corners": corners_of(node, ctx["scale"])}
        if fill and fill["kind"] == "solid":
            child["fill"] = fill["color"]
        elif fill and fill["kind"] == "gradient":
            child["fill"] = gradient_fallback(fill)
        if border:
            child["border"] = border
        if shadows:
            child["shadows"] = shadows
        out.append(child)
        return
    ctx["warnings"].append("%s: 类型 %s 暂不支持，已跳过" % (where, ntype))


def collect_roots(data):
    if isinstance(data, list):
        return data
    if not isinstance(data, dict):
        fail("无法识别的输入：顶层必须是对象或数组")
    nodes = data.get("nodes")
    if isinstance(nodes, dict) and nodes:
        return [v.get("document", v) for v in nodes.values() if isinstance(v, dict)]
    document = data.get("document")
    if isinstance(document, dict):
        return [document]
    if "type" in data:
        return [data]
    fail("无法识别的输入结构：期望 REST nodes / document / 裸节点 / 节点数组")


def find_frames(roots):
    frames = []

    def visit(node):
        if not isinstance(node, dict):
            return
        if node.get("type") in FRAME_TYPES and node.get("type") != "CANVAS":
            frames.append(node)
            return
        for child in node.get("children") or []:
            visit(child)

    for root in roots:
        visit(root)
    return frames


def build_frame(frame, ctx, multi):
    box = frame.get("absoluteBoundingBox") or {}
    width = float(box.get("width", 0) or 0)
    height = float(box.get("height", 0) or 0)
    if width <= 0 or height <= 0:
        fail("frame %r 缺少有效的 absoluteBoundingBox 尺寸" % node_name(frame))
    scale = ctx["scale"]
    base_x = float(box.get("x", 0) or 0)
    base_y = float(box.get("y", 0) or 0)
    ox, oy = (0.0, 0.0) if multi else (base_x, base_y)
    ctx["px"] = lambda b: round((float(b.get("x", 0) or 0) - ox) * scale, 2)
    ctx["py"] = lambda b: round((float(b.get("y", 0) or 0) - oy) * scale, 2)
    ctx["sw"] = lambda b: round(float(b.get("width", 0) or 0) * scale, 2)
    ctx["sh"] = lambda b: round(float(b.get("height", 0) or 0) * scale, 2)

    where = node_name(frame)
    fill = pick_background(frame.get("fills"), ctx, where)
    bg = "#FFFFFF"
    pre_children = []
    if fill and fill["kind"] == "solid":
        bg = fill["color"]
    elif fill and fill["kind"] == "image":
        emit_image(frame, box, fill, ctx, pre_children)

    out = []
    for child in frame.get("children") or []:
        emit(child, ctx, out)
    return {
        "name": where,
        "x": round(base_x * scale, 2) if multi else 0,
        "y": round(base_y * scale, 2) if multi else 0,
        "w": round(width * scale, 2),
        "h": round(height * scale, 2),
        "bg": bg,
        "children": pre_children + out,
    }


def main():
    parser = argparse.ArgumentParser(description="Figma 节点 JSON → axvg spec.json（离线、纯标准库）")
    parser.add_argument("input", help="Figma REST nodes / document / 裸节点 JSON 文件")
    parser.add_argument("-o", "--output", help="输出 spec.json 路径")
    parser.add_argument("--frame", help="按 id 或 name 选择 frame（默认第一个）")
    parser.add_argument("--list", action="store_true", help="仅列出可用 frame 后退出")
    parser.add_argument("--all-frames", action="store_true", help="导出全部 frame（保留原始绝对坐标）")
    parser.add_argument("--scale", type=float, default=1.0, help="坐标缩放（默认 1.0；2x 设计稿填 0.5 或 2）")
    parser.add_argument("--images", help="图片 sidecar JSON：{imageRef: base64}")
    args = parser.parse_args()

    if args.scale <= 0:
        fail("--scale 必须为正数")
    roots = collect_roots(load_json(args.input))
    frames = find_frames(roots)
    if not frames:
        fail("输入中未找到 FRAME/COMPONENT/INSTANCE 节点；请从 Figma 导出 frame 或页面节点")

    if args.list:
        print(json.dumps({"frames": [
            {"index": i, "id": f.get("id"), "name": node_name(f),
             "w": round(float((f.get("absoluteBoundingBox") or {}).get("width", 0) or 0) * args.scale, 2),
             "h": round(float((f.get("absoluteBoundingBox") or {}).get("height", 0) or 0) * args.scale, 2)}
            for i, f in enumerate(frames)]}, ensure_ascii=False, indent=2))
        return
    if not args.output:
        fail("缺少 -o/--output（或先用 --list 查看可用 frame）")

    if args.all_frames:
        selected = frames
    elif args.frame:
        selected = [f for f in frames if args.frame in (f.get("id"), node_name(f))]
        if not selected:
            fail("未找到 frame %r；可用：%s" % (args.frame, ", ".join(
                "%s(%s)" % (node_name(f), f.get("id")) for f in frames)))
        selected = selected[:1]
    else:
        selected = frames[:1]

    ctx = {
        "scale": args.scale, "warnings": [], "spec_images": {}, "sidecar": {},
        "text": 0, "images": 0, "images_degraded": 0, "gradients": 0, "vectors": 0,
        "hidden": 0, "empty": 0,
    }
    if args.images:
        sidecar = load_json(args.images)
        if not isinstance(sidecar, dict):
            fail("--images 必须是 {imageRef: base64} 形式的对象")
        ctx["sidecar"] = sidecar

    spec_frames = [build_frame(f, ctx, args.all_frames) for f in selected]
    spec = {"frames": spec_frames}
    if ctx["spec_images"]:
        spec["images"] = ctx["spec_images"]

    out_path = os.path.abspath(args.output)
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(spec, f, ensure_ascii=False, indent=2)

    print(json.dumps({
        "spec": out_path,
        "frames": len(spec_frames),
        "children": sum(len(f["children"]) for f in spec_frames),
        "text": ctx["text"],
        "images": ctx["images"],
        "images_degraded": ctx["images_degraded"],
        "gradients": ctx["gradients"],
        "vectors_skipped": ctx["vectors"],
        "hidden_skipped": ctx["hidden"],
        "empty_skipped": ctx["empty"],
        "warnings": ctx["warnings"],
    }, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
