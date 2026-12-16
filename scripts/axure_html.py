#!/usr/bin/env python3
"""axure_html.py — Axure HTML 导出 → axvg spec.json（纯标准库，不联网）

输入：Axure「发布 > 生成 HTML 文件」导出的目录，或该目录的 .zip。
输出：axvg 规格 spec.json（frames[].children 为扁平绝对坐标 rect/circle/hline/text/line/image），
可直接交给 `node scripts/axvg.mjs build <spec.json> -o page.axvg.json` 编译为剪贴板 JSON，
或经 MCP `generate_from_axure_html` 离线写出原生可编辑 .rp。

用法：
  python3 scripts/axure_html.py <export-dir|export.zip> -o <out.spec.json>
                                [--page <名称|url>] [--list] [--all-pages] [--scale 1]

数据来源（按可用性自动降级，绝不静默丢信息）：
  - data/document.js   ：$axure.loadDocument({...}) → 页面清单 / 母版定义
  - files/<页>/data.js ：$axure.loadCurrentPage({...}) → page.diagram.objects 元件树
  - <url>.html         ：按 objectPaths 的 DOM id 回填文本（data.js 内文本缺失时）

降级策略（全部写入 warnings）：
  - 线性/径向渐变栅格化为位图（角度字段未迁移，按垂直方向；无法解析时退回首个色标）
  - 纯色 alpha < 255 丢弃透明度；rotation 忽略（按轴对齐输出）
  - 动态面板按状态分组静态输出（每状态一个 group，后续状态垂直堆叠，
    不支持状态切换）；母版按引用展开失败时跳过并告警
  - 图片缺文件时落 #E5E5E5 占位并计入 images_degraded
  - 交互仅迁移 OnClick 的页面跳转（linkWindow → goto）；其余事件/动作、
    外链与无法解析的目标跳过并计入 interactions_skipped，绝不静默丢弃
  - Axhub Make 项目包（React 源码）无法确定性转换 → 直接报错并引导改用 Axure HTML 导出
"""
import argparse
import base64
import hashlib
import json
import os
import re
import shutil
import sys
import tempfile
import zipfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gradient_raster import rasterize  # noqa: E402

DOM_ID_RE = re.compile(r'id="(u\d+)"')
DEFAULT_TEXT_COLOR = "#333333"
DEFAULT_LINE_COLOR = "#565656"
WHITE = "#FFFFFF"
MAKE_MARKERS = ("annotation-source.json", "index.tsx", ".tsx")


def fail(msg):
    sys.stderr.write("ERROR: %s\n" % msg)
    sys.exit(1)


def warn(ctx, msg):
    ctx["warnings"].append(msg)


# ---------------------------------------------------------------- JS 数据解析

def strip_comments(text):
    out = []
    i, n = 0, len(text)
    in_str, quote, escape = False, "", False
    while i < n:
        ch = text[i]
        if in_str:
            out.append(ch)
            if escape:
                escape = False
            elif ch == "\\":
                escape = True
            elif ch == quote:
                in_str = False
            i += 1
            continue
        nxt = text[i + 1] if i + 1 < n else ""
        if ch in "\"'":
            in_str, quote = True, ch
            out.append(ch)
            i += 1
        elif ch == "/" and nxt == "/":
            while i < n and text[i] not in "\r\n":
                i += 1
        elif ch == "/" and nxt == "*":
            i += 2
            while i + 1 < n and not (text[i] == "*" and text[i + 1] == "/"):
                i += 1
            i += 2
        else:
            out.append(ch)
            i += 1
    return "".join(out)


def quote_bare_keys(text):
    out = []
    i, n = 0, len(text)
    in_str, quote, escape = False, "", False
    while i < n:
        ch = text[i]
        if in_str:
            out.append(ch)
            if escape:
                escape = False
            elif ch == "\\":
                escape = True
            elif ch == quote:
                in_str = False
            i += 1
            continue
        if ch in "\"'":
            in_str, quote = True, ch
            out.append(ch)
            i += 1
            continue
        if ch in "{,":
            out.append(ch)
            i += 1
            while i < n and text[i] in " \t\r\n":
                out.append(text[i])
                i += 1
            m = re.match(r"([A-Za-z_$][\w$]*)(\s*:)", text[i:])
            if m:
                out.append('"%s"' % m.group(1))
                out.append(m.group(2))
                i += m.end()
            continue
        out.append(ch)
        i += 1
    return "".join(out)


def parse_relaxed(text):
    try:
        return json.loads(text)
    except ValueError:
        pass
    cleaned = quote_bare_keys(strip_comments(text))
    cleaned = re.sub(r",(\s*[}\]])", r"\1", cleaned)
    try:
        return json.loads(cleaned)
    except ValueError as exc:
        raise ValueError("JSON 解析失败: %s" % exc)


def extract_call_arg(text, call_name):
    idx = text.find(call_name)
    if idx < 0:
        return None
    start = text.find("(", idx)
    if start < 0:
        return None
    depth, i, n = 0, start, len(text)
    in_str, quote, escape = False, "", False
    while i < n:
        ch = text[i]
        if in_str:
            if escape:
                escape = False
            elif ch == "\\":
                escape = True
            elif ch == quote:
                in_str = False
        elif ch in "\"'":
            in_str, quote = True, ch
        elif ch == "(":
            depth += 1
        elif ch == ")":
            depth -= 1
            if depth == 0:
                return text[start + 1:i]
        i += 1
    return None


def load_js_object(path, call_name):
    try:
        with open(path, "r", encoding="utf-8", errors="replace") as f:
            raw = f.read()
    except OSError as exc:
        raise ValueError("无法读取 %s: %s" % (path, exc))
    arg = extract_call_arg(raw, call_name)
    if arg is None:
        raise ValueError("%s 中未找到 %s(...) 调用" % (path, call_name))
    try:
        return parse_relaxed(arg)
    except ValueError as exc:
        raise ValueError("%s: %s" % (path, exc))


# ---------------------------------------------------------------- 输入定位

def is_make_project(path):
    try:
        entries = os.listdir(path)
    except OSError:
        return False
    if "annotation-source.json" in entries or "index.tsx" in entries:
        return True
    if "package.json" in entries:
        try:
            with open(os.path.join(path, "package.json"), "r", encoding="utf-8") as f:
                pkg = json.load(f)
            deps = {**pkg.get("dependencies", {}), **pkg.get("devDependencies", {})}
            if "react" in deps and "src" in entries:
                return True
        except (OSError, ValueError):
            pass
    return False


def find_export_root(path):
    if os.path.isfile(os.path.join(path, "data", "document.js")):
        return path
    if os.path.isdir(os.path.join(path, "files")) and any(
            name.endswith(".html") for name in os.listdir(path)):
        return path
    subs = [os.path.join(path, n) for n in os.listdir(path) if os.path.isdir(os.path.join(path, n))]
    for sub in subs:
        if os.path.isfile(os.path.join(sub, "data", "document.js")):
            return sub
    return None


def prepare_source(raw, ctx):
    path = os.path.abspath(raw)
    if not os.path.exists(path):
        fail("输入不存在: %s" % path)
    if os.path.isfile(path) and path.lower().endswith(".zip"):
        tmp = tempfile.mkdtemp(prefix="axure-html-")
        ctx["cleanup"].append(tmp)
        try:
            with zipfile.ZipFile(path) as zf:
                zf.extractall(tmp)
        except zipfile.BadZipFile as exc:
            fail("不是合法 zip：%s（%s）" % (path, exc))
        path = tmp
    if not os.path.isdir(path):
        fail("输入必须是 Axure HTML 导出目录或其 .zip：%s" % path)
    root = find_export_root(path)
    if root is None:
        if is_make_project(path):
            fail("检测到 Axhub Make 项目包（React 源码包，index.tsx / annotation-source.json），"
                 "它无法确定性转换为可编辑 .rp。请在 Axure 中对 RP 源文件执行「发布 > 生成 HTML 文件」，"
                 "再把导出目录交给本工具。")
        fail("未识别为 Axure HTML 导出：缺少 data/document.js 或 files/*/data.js（%s）" % path)
    if is_make_project(root):
        fail("检测到 Axhub Make 项目包（React 源码包），无法确定性转换为可编辑 .rp。"
             "请改用 Axure「发布 > 生成 HTML 文件」导出的目录。")
    return root


# ---------------------------------------------------------------- 页面清单

def flatten_sitemap(nodes, out):
    for node in nodes or []:
        if not isinstance(node, dict):
            continue
        url = node.get("url")
        name = node.get("pageName") or node.get("name") or url
        if url:
            out.append({"name": str(name), "url": str(url)})
        flatten_sitemap(node.get("children"), out)


def discover_pages(root, ctx):
    pages = []
    doc_path = os.path.join(root, "data", "document.js")
    document = None
    if os.path.isfile(doc_path):
        try:
            document = load_js_object(doc_path, "loadDocument")
        except ValueError as exc:
            warn(ctx, "data/document.js 解析失败（%s），转为扫描 files/*/data.js" % exc)
    if isinstance(document, dict):
        sitemap = document.get("sitemap") or {}
        flatten_sitemap(sitemap.get("rootNodes"), pages)
        ctx["document"] = document
    seen = {p["url"] for p in pages}
    files_dir = os.path.join(root, "files")
    if os.path.isdir(files_dir):
        for slug in sorted(os.listdir(files_dir)):
            data_path = os.path.join(files_dir, slug, "data.js")
            if not os.path.isfile(data_path):
                continue
            try:
                page = load_js_object(data_path, "loadCurrentPage")
            except ValueError as exc:
                warn(ctx, "files/%s/data.js 解析失败（%s），跳过" % (slug, exc))
                continue
            body = page.get("page") if isinstance(page, dict) else None
            url = (page.get("url") if isinstance(page, dict) else None) or (slug + ".html")
            name = (body.get("name") if isinstance(body, dict) else None) or slug
            if url not in seen:
                pages.append({"name": str(name), "url": str(url)})
                seen.add(url)
    for page in pages:
        page["dataPath"] = os.path.join(root, "files", os.path.splitext(page["url"])[0], "data.js")
        page["htmlPath"] = os.path.join(root, page["url"])
        if not os.path.isfile(page["dataPath"]):
            for slug in os.listdir(files_dir) if os.path.isdir(files_dir) else []:
                cand = os.path.join(files_dir, slug, "data.js")
                if os.path.isfile(cand):
                    try:
                        page_doc = load_js_object(cand, "loadCurrentPage")
                        if isinstance(page_doc, dict) and page_doc.get("url") == page["url"]:
                            page["dataPath"] = cand
                            break
                    except ValueError:
                        continue
    return pages


def load_masters(document, ctx):
    masters = {}
    if not isinstance(document, dict):
        return masters
    raw = document.get("masters")
    items = []
    if isinstance(raw, dict):
        items = list(raw.values())
    elif isinstance(raw, list):
        items = raw
    for item in items:
        if not isinstance(item, dict):
            continue
        name = item.get("name") or item.get("packageId")
        if name:
            masters[str(name)] = item
        if item.get("packageId"):
            masters[str(item["packageId"])] = item
    return masters


# ---------------------------------------------------------------- 元件树提取

def color_of(ctx, value, where):
    if isinstance(value, str):
        s = value.strip()
        if re.match(r"^#[0-9a-fA-F]{6}$", s):
            return s.upper()
        if re.match(r"^#[0-9a-fA-F]{8}$", s):
            warn(ctx, "%s: 8 位十六进制颜色 %s 丢弃 alpha → #%s" % (where, s, s[1:7].upper()))
            return ("#" + s[1:7]).upper()
        return None
    if isinstance(value, (int, float)):
        v = int(value) & 0xFFFFFFFF
        a, r, g, b = (v >> 24) & 0xFF, (v >> 16) & 0xFF, (v >> 8) & 0xFF, v & 0xFF
        if a < 255:
            warn(ctx, "%s: 颜色 alpha=%.2f 已丢弃（Axure 剪贴板仅支持 6 位十六进制）" % (where, a / 255.0))
        return "#%02X%02X%02X" % (r, g, b)
    return None


def style_of(obj):
    style = obj.get("style")
    return style if isinstance(style, dict) else {}


def gradient_stop_rgb(value):
    """渐变色标专用：返回 (hex, alpha)，alpha 烘焙进位图故不告警。"""
    if isinstance(value, str):
        s = value.strip()
        m = re.match(r"^#([0-9a-fA-F]{6})$", s)
        if m:
            return ("#" + m.group(1)).upper(), 1.0
        m = re.match(r"^#([0-9a-fA-F]{8})$", s)
        if m:
            return ("#" + m.group(1)[2:8]).upper(), int(m.group(1)[0:2], 16) / 255.0
        return None
    if isinstance(value, (int, float)):
        v = int(value) & 0xFFFFFFFF
        a, r, g, b = (v >> 24) & 0xFF, (v >> 16) & 0xFF, (v >> 8) & 0xFF, v & 0xFF
        return "#%02X%02X%02X" % (r, g, b), a / 255.0
    return None


def gradient_stops_of(fill):
    """解析 Axure 渐变色标（别名容忍），position 大于 1 时按百分制处理。"""
    stops = fill.get("gradientStops") or fill.get("colorStops") or fill.get("stops") or []
    parsed = []
    for stop in stops:
        if not isinstance(stop, dict):
            continue
        rgb = gradient_stop_rgb(stop.get("color") if "color" in stop else stop.get("hex"))
        if rgb is None:
            continue
        offset = stop.get("position", stop.get("offset", stop.get("at", 0)))
        if not isinstance(offset, (int, float)):
            continue
        offset = float(offset)
        if offset > 1.0:
            offset /= 100.0
        alpha = stop.get("alpha", 1.0)
        if not isinstance(alpha, (int, float)):
            alpha = 1.0
        parsed.append({
            "offset": min(max(offset, 0.0), 1.0),
            "color": rgb[0],
            "alpha": min(max(float(rgb[1]) * float(alpha), 0.0), 1.0),
        })
    parsed.sort(key=lambda item: item["offset"])
    return parsed


def gradient_fallback(fill):
    stops = ((fill or {}).get("gradient") or {}).get("stops") or []
    return (stops[0].get("color") if stops else None) or "#CCCCCC"


def fill_of(obj, ctx, where):
    style = style_of(obj)
    fill = style.get("fill")
    if not isinstance(fill, dict):
        fill = obj.get("fill") if isinstance(obj.get("fill"), dict) else None
    if not fill:
        return None
    ftype = fill.get("fillType")
    image = fill.get("image")
    if image or ftype == 3:
        return {"kind": "image", "ref": image or fill.get("imagePath")}
    if ftype in (1, 2):
        stops = gradient_stops_of(fill)
        if len(stops) >= 2:
            warn(ctx, "%s: 渐变角度未迁移（按垂直方向栅格化）" % where)
            return {"kind": "gradient", "gradient": {
                "type": "linear" if ftype == 1 else "radial",
                "stops": stops,
                "from": {"x": 0.5, "y": 0.0},
                "to": {"x": 0.5, "y": 1.0},
            }}
        color = stops[0]["color"] if stops else None
        warn(ctx, "%s: 无法解析渐变色标，已退回首个色标 → %s" % (where, color or "#CCCCCC"))
        return {"kind": "solid", "color": color or "#CCCCCC"}
    color = color_of(ctx, fill.get("color"), where)
    return {"kind": "solid", "color": color} if color else None


def border_of(obj, ctx, where):
    style = style_of(obj)
    width = style.get("borderWidth")
    if not isinstance(width, (int, float)) or width <= 0:
        bw = style.get("border")
        width = bw.get("thickness", bw.get("width")) if isinstance(bw, dict) else bw
    if not isinstance(width, (int, float)) or width <= 0:
        return None
    color = color_of(ctx, style.get("borderColor") or style.get("lineColor"), where) or "#000000"
    return {"color": color, "thickness": round(float(width), 2)}


def corners_of(obj):
    style = style_of(obj)
    for key in ("cornerRadius", "borderRadius", "radius"):
        value = style.get(key)
        if isinstance(value, (int, float)) and value > 0:
            return round(float(value), 2)
    return 0


def rotation_of(obj):
    style = style_of(obj)
    for key in ("rotation", "rotate"):
        value = style.get(key)
        if isinstance(value, (int, float)) and abs(value) > 0.5:
            return float(value)
    return 0


def text_of(obj):
    text = obj.get("text")
    if isinstance(text, str) and text.strip():
        return text
    if isinstance(text, dict):
        value = text.get("text") or text.get("content") or text.get("html")
        if isinstance(value, str) and value.strip():
            return value
    value = obj.get("labelText")
    if isinstance(value, str) and value.strip():
        return value
    return ""


def text_style_of(obj):
    style = style_of(obj)
    merged = {}
    text = obj.get("text")
    if isinstance(text, dict) and isinstance(text.get("style"), dict):
        merged.update(text["style"])
    merged.update(style)
    return merged


_METRIC_RE = re.compile(r"^\s*(-?\d+(?:\.\d+)?)\s*(px|pt)?\s*$", re.I)


def parse_metric(value):
    """数值或 'Npx'/'Npt' 字符串 → 像素值；无法解析返回 None。"""
    if isinstance(value, bool):
        return None
    if isinstance(value, (int, float)):
        return float(value)
    if isinstance(value, str):
        match = _METRIC_RE.match(value)
        if match:
            number = float(match.group(1))
            return number * 4.0 / 3.0 if (match.group(2) or "").lower() == "pt" else number
    return None


def line_height_of(obj, ctx, where):
    style = text_style_of(obj)
    for key in ("lineHeight", "lineSpacing"):
        raw = style.get(key)
        if raw is None or raw == "":
            continue
        value = parse_metric(raw)
        if value is None:
            warn(ctx, "%s: 行高无法解析（%r），已忽略" % (where, raw))
            return None
        if value < 0:
            warn(ctx, "%s: 行高为负（%r），已忽略" % (where, raw))
            return None
        return value if value > 0 else None
    return None


def letter_spacing_of(obj, ctx, where):
    style = text_style_of(obj)
    for key in ("letterSpacing", "characterSpacing"):
        raw = style.get(key)
        if raw is None or raw == "":
            continue
        value = parse_metric(raw)
        if value is None:
            warn(ctx, "%s: 字距无法解析（%r），已忽略" % (where, raw))
            return None
        return value
    return None


def text_color_of(obj, ctx, where):
    style = text_style_of(obj)
    for key in ("color", "fontColor", "foregroundColor", "textColor"):
        if key in style:
            color = color_of(ctx, style.get(key), where)
            if color:
                return color
    return DEFAULT_TEXT_COLOR


def font_size_of(obj):
    style = text_style_of(obj)
    for key in ("fontSize", "size"):
        value = style.get(key)
        if isinstance(value, (int, float)) and value > 0:
            return float(value)
    text = obj.get("text")
    if isinstance(text, dict):
        value = text.get("fontSize")
        if isinstance(value, (int, float)) and value > 0:
            return float(value)
    return 14.0


def font_weight_of(obj):
    style = text_style_of(obj)
    if style.get("bold") is True:
        return 700
    raw = style.get("fontWeight") or style.get("weight")
    if isinstance(raw, str):
        mapping = {"bold": 700, "semi-bold": 600, "semibold": 600, "medium": 500, "regular": 400, "normal": 400}
        lowered = raw.replace(" ", "").lower()
        if lowered in mapping:
            return mapping[lowered]
        try:
            raw = float(raw)
        except ValueError:
            return 400
    if isinstance(raw, (int, float)):
        return min((400, 500, 600, 700), key=lambda w: abs(w - float(raw)))
    return 400


def text_align_of(obj):
    style = text_style_of(obj)
    raw = style.get("textAlign") or style.get("horizontalAlignment")
    if isinstance(raw, (int, float)):
        return {0: "left", 1: "center", 2: "right"}.get(int(raw), "left")
    if isinstance(raw, str):
        lowered = raw.lower()
        if "center" in lowered or "middle" in lowered:
            return "center"
        if "right" in lowered:
            return "right"
    return "left"


def classify(obj):
    raw = " ".join(str(obj.get(key, "")) for key in ("type", "widgetType", "shapeType", "label", "name", "labelText", "image"))
    text = raw.lower()
    if any(word in text for word in ("ellipse", "circle", "椭圆", "圆形")):
        return "circle"
    if "line" in text or "connector" in text or "分隔线" in text or "直线" in text:
        return "line"
    if "image" in text or "图片" in text or "图像" in text:
        return "image"
    return "rect"


def location_of(obj, style):
    loc = style.get("location")
    if not isinstance(loc, dict):
        loc = obj.get("location") if isinstance(obj.get("location"), dict) else {}
    size = style.get("size")
    if not isinstance(size, dict):
        size = obj.get("size") if isinstance(obj.get("size"), dict) else {}
    x = loc.get("x", obj.get("x", 0))
    y = loc.get("y", obj.get("y", 0))
    w = size.get("width", obj.get("width", 0))
    h = size.get("height", obj.get("height", 0))
    def num(v):
        return float(v) if isinstance(v, (int, float)) else 0.0
    return num(x), num(y), num(w), num(h)


def resolve_image(obj, root, ctx, where):
    style = style_of(obj)
    candidates = []
    fill = style.get("fill") if isinstance(style.get("fill"), dict) else None
    for source in (fill, style):
        if not isinstance(source, dict):
            continue
        for key in ("image", "imagePath", "normal", "url"):
            value = source.get(key)
            if isinstance(value, str) and value:
                candidates.append(value)
        image = source.get("image")
        if isinstance(image, dict):
            for value in image.values():
                if isinstance(value, str) and value:
                    candidates.append(value)
    for ref in candidates:
        if not re.search(r"\.(png|jpe?g|gif|bmp|svg|webp)$", ref, re.I):
            continue
        path = os.path.normpath(os.path.join(root, ref.lstrip("./\\")))
        if not os.path.isfile(path):
            continue
        try:
            if os.path.getsize(path) > 8 * 1024 * 1024:
                warn(ctx, "%s: 图片 %s 超过 8MB，已改为灰色占位" % (where, ref))
                return None
            with open(path, "rb") as f:
                payload = base64.b64encode(f.read()).decode("ascii")
        except OSError as exc:
            warn(ctx, "%s: 图片 %s 读取失败（%s）" % (where, ref, exc))
            return None
        key = hashlib.sha1(base64.b64decode(payload)).hexdigest()
        ctx["spec_images"][key] = payload
        return key
    if candidates:
        warn(ctx, "%s: 图片引用 %s 在导出目录中不存在，已用 #E5E5E5 占位" % (where, candidates[0]))
    else:
        warn(ctx, "%s: 图片元件缺少文件引用，已用 #E5E5E5 占位" % where)
    return None


def emit_gradient(where, box, fill, ctx, out, ellipse=False, corners=0.0, border=None):
    """把渐变栅格化成位图（圆角/描边一并烘焙），以 image 子节点输出。失败返回 False。"""
    gradient = (fill or {}).get("gradient") or {}
    w, h = box[2], box[3]
    start = gradient.get("from") or {}
    end = gradient.get("to") or {}
    px_gradient = {
        "type": gradient.get("type"),
        "stops": gradient.get("stops") or [],
        "from": {"x": float(start.get("x", 0.0) or 0) * w, "y": float(start.get("y", 0.0) or 0) * h},
        "to": {"x": float(end.get("x", 0.0) or 0) * w, "y": float(end.get("y", 0.0) or 0) * h},
    }
    payload = rasterize(px_gradient, w, h, corners=corners, border=border, ellipse=ellipse)
    if not payload:
        warn(ctx, "%s: 渐变无法栅格化（色标/渐变轴无效），已退回首个色标" % where)
        return False
    key = hashlib.sha1(payload).hexdigest()
    ctx["spec_images"][key] = base64.b64encode(payload).decode("ascii")
    out.append({"kind": "image", "name": where + "（渐变）", "imageKey": key,
                "x": box[0], "y": box[1], "w": w, "h": h})
    ctx["gradients"] += 1
    return True


def html_text_map(path, ctx):
    mapping = {}
    if not os.path.isfile(path):
        warn(ctx, "页面 HTML 不存在（%s），文本仅依赖 data.js" % os.path.basename(path))
        return mapping
    try:
        with open(path, "r", encoding="utf-8", errors="replace") as f:
            raw = f.read()
    except OSError as exc:
        warn(ctx, "页面 HTML 读取失败（%s）" % exc)
        return mapping
    matches = list(DOM_ID_RE.finditer(raw))
    for index, match in enumerate(matches):
        dom_id = match.group(1)
        start = match.end()
        end = matches[index + 1].start() if index + 1 < len(matches) else min(len(raw), start + 8000)
        segment = raw[start:end]
        # 段起点落在 start 之后（id 属性之后），先把本元件开标签的剩余部分切掉；
        # 段终点落在下一个 id 匹配之前，会残留下一个开标签的 `<div ` 前缀，一并切掉。
        gt = segment.find(">")
        if gt >= 0:
            segment = segment[gt + 1:]
        lt = segment.rfind("<")
        if lt >= 0:
            segment = segment[:lt]
        segment = re.sub(r"<(script|style)[^>]*>.*?</\1>", " ", segment, flags=re.S | re.I)
        text = re.sub(r"<[^>]+>", " ", segment)
        text = (text.replace("&nbsp;", " ").replace("&lt;", "<").replace("&gt;", ">")
                    .replace("&amp;", "&").replace("&quot;", '"').replace("&#39;", "'"))
        text = re.sub(r"\s+", " ", text).strip()
        if text:
            mapping.setdefault(dom_id, text)
    return mapping


# ---------------------------------------------------------------- 层级与偏移

def build_hierarchy(objects, page):
    """返回 (children_map, roots)：children_map[parent_id] = [child ids]；无层级时全部视为 root。"""
    by_id = {str(o.get("id")): o for o in objects if isinstance(o, dict) and o.get("id") is not None}
    children = {}
    parented = set()
    diagram = page.get("diagram") if isinstance(page.get("diagram"), dict) else {}
    paths = diagram.get("objectPaths")
    if isinstance(paths, dict):
        for oid, chain in paths.items():
            if isinstance(chain, list) and len(chain) >= 2:
                parent = str(chain[-2])
                child = str(oid)
                if parent in by_id and child in by_id:
                    children.setdefault(parent, []).append(child)
                    parented.add(child)
    for oid, obj in by_id.items():
        nested = obj.get("objects")
        if isinstance(nested, list):
            for child in nested:
                if isinstance(child, dict) and child.get("id") is not None:
                    cid = str(child["id"])
                    if cid not in by_id:
                        by_id[cid] = child
                    children.setdefault(oid, []).append(cid)
                    parented.add(cid)
    roots = [oid for oid in by_id if oid not in parented]
    return by_id, children, roots


def is_contained(obj):
    return obj.get("isContained") is True


def expand_master(obj, ctx, offsets, depth, out, masters):
    ref = obj.get("referenceMaster") or obj.get("masterId") or obj.get("master")
    if isinstance(ref, dict):
        ref = ref.get("name") or ref.get("packageId")
    master = masters.get(str(ref)) if ref is not None else None
    if master is None:
        warn(ctx, "%s: 母版引用 %r 未解析，已跳过" % (obj.get("label") or obj.get("name") or "master", ref))
        return
    diagram = master.get("diagram") if isinstance(master.get("diagram"), dict) else {}
    for child in diagram.get("objects") or []:
        emit_object(child, ctx, offsets, depth + 1, out, masters)


def emit_text(obj, box, ctx, out, html_map, dom_id):
    where = obj.get("label") or obj.get("name") or "text"
    content = text_of(obj)
    if not content and dom_id:
        content = html_map.get(dom_id, "")
    if not content or not content.strip():
        ctx["empty"] += 1
        return
    x, y, w, h = box
    item = {
        "kind": "text", "name": str(where), "content": content,
        "x": x, "y": y, "w": w, "h": h,
        "size": round(font_size_of(obj) * ctx["scale"], 2),
        "weight": font_weight_of(obj), "align": text_align_of(obj),
        "color": text_color_of(obj, ctx, str(where)),
    }
    line_height = line_height_of(obj, ctx, str(where))
    if line_height is not None:
        item["lineHeight"] = round(line_height * ctx["scale"], 2)
    letter_spacing = letter_spacing_of(obj, ctx, str(where))
    if letter_spacing:
        item["letterSpacing"] = round(letter_spacing * ctx["scale"], 2)
    out.append(item)
    ctx["text"] += 1


_EXTERNAL_LINK_RE = re.compile(r"^(?:https?:)?//", re.I)
_NEW_WINDOW_VALUES = {"new", "blank", "_blank", "popup", "newtab", "new-window", "newwindow"}
_LINK_VERBS = ("link", "linkwindow", "openlink", "goto")
_ADDRESSABLE_KINDS = ("rect", "circle", "image", "hline")
_EVENT_ALIASES = {
    "onclick": "OnClick", "click": "OnClick",
    "onmouseenter": "OnMouseEnter", "mouseenter": "OnMouseEnter",
    "onmouseleave": "OnMouseLeave", "mouseleave": "OnMouseLeave",
}


def normalize_event(name):
    raw = str(name or "OnClick").strip()
    return _EVENT_ALIASES.get(raw.lower(), raw or "OnClick")


def collect_interaction_defs(entry):
    """把 data.js 里各种交互记录形状归一化为 [{event, actions}]。"""
    def is_action(item):
        return isinstance(item, dict) and isinstance(item.get("action"), str)

    if isinstance(entry, list):
        events = entry
    elif isinstance(entry, dict):
        if isinstance(entry.get("interactions"), list):
            events = entry["interactions"]
        elif isinstance(entry.get("events"), list):
            events = entry["events"]
        elif isinstance(entry.get("events"), dict):
            events = []
            for name, actions in entry["events"].items():
                if isinstance(actions, dict):
                    actions = [actions]
                if isinstance(actions, list):
                    events.append({"event": name, "actions": actions})
        elif is_action(entry):
            return [{"event": normalize_event(entry.get("event")), "actions": [entry]}]
        else:
            return []
    else:
        return []

    defs = []
    for item in events:
        if not isinstance(item, dict):
            continue
        actions = item.get("actions")
        if not isinstance(actions, list):
            actions = [item] if is_action(item) else []
        actions = [a for a in actions if isinstance(a, dict)]
        if actions:
            name = item.get("event") or item.get("name") or item.get("type")
            defs.append({"event": normalize_event(name), "actions": actions})
    return defs


def gather_interaction_defs(obj, ctx):
    defs = collect_interaction_defs(obj.get("interactions"))
    imap = ctx.get("interaction_map") or {}
    for key in (obj.get("id"), obj.get("label"), obj.get("name")):
        if key is None:
            continue
        if str(key) in imap:
            defs.extend(collect_interaction_defs(imap[str(key)]))
    return defs


def skip_interactions(ctx, where, defs, reason):
    if not defs:
        return False
    ctx["interactions_skipped"] += sum(len(d["actions"]) for d in defs)
    warn(ctx, "%s: %s" % (where, reason))
    return True


def resolve_page_ref(page_ref, ctx):
    """把导出里的页面引用（名称 / url / html 文件名）映射到发现出来的页面。"""
    if not page_ref:
        return None
    ref = str(page_ref).strip()
    if not ref:
        return None
    by_name = ctx.get("pages_by_name") or {}
    by_url = ctx.get("pages_by_url") or {}
    for table in (by_url, by_name):
        if ref in table:
            return table[ref]["name"]
    base = os.path.basename(ref)
    if base in by_url:
        return by_url[base]["name"]
    stem = os.path.splitext(base)[0]
    if stem in by_name:
        return by_name[stem]["name"]
    if stem:
        for url, page in by_url.items():
            if os.path.splitext(os.path.basename(url))[0] == stem:
                return page["name"]
    return None


def resolve_link(action, ctx, where):
    """把 linkWindow 类动作解析为 (page_name, window)，失败返回 (None, 跳过原因)。"""
    target = None
    for key in ("targetPage", "page", "targetUrl", "url", "target", "href"):
        value = action.get(key)
        if isinstance(value, str) and value.strip():
            target = value.strip()
            break
    if not target:
        return None, "缺少目标页面"
    lowered = target.lower()
    if _EXTERNAL_LINK_RE.match(target) or lowered.startswith(("mailto:", "tel:", "javascript:", "#")):
        return None, "外链 %r" % target
    page_name = resolve_page_ref(target, ctx)
    if page_name is None:
        target_type = action.get("targetType", action.get("linkType"))
        if str(target_type) in ("2", "3"):
            return None, "非跳转动作（targetType=%s）" % target_type
        return None, "目标页面 %r 不在导出范围内" % target
    window_raw = action.get("windowType", action.get("targetWindow", action.get("window")))
    if isinstance(window_raw, (int, float)) and not isinstance(window_raw, bool):
        window = "new" if int(window_raw) == 1 else "current"
    elif isinstance(window_raw, str) and window_raw.strip().lower() in _NEW_WINDOW_VALUES:
        window = "new"
    else:
        window = "current"
    return (page_name, window), None


def _walk_nodes(nodes):
    for node in nodes or []:
        if not isinstance(node, dict):
            continue
        yield node
        for sub in _walk_nodes(node.get("children")):
            yield sub


def _collect_names(nodes, acc=None):
    names = set() if acc is None else acc
    for node in _walk_nodes(nodes):
        name = node.get("name")
        if name:
            names.add(name)
    return names


def _shift_nodes(nodes, dy):
    for node in _walk_nodes(nodes):
        y = node.get("y")
        if isinstance(y, (int, float)) and not isinstance(y, bool):
            node["y"] = round(y + dy, 2)


def _nodes_union_bbox(nodes):
    bounds = None
    for node in _walk_nodes(nodes):
        x = node.get("x")
        y = node.get("y")
        w = node.get("w")
        h = node.get("h")
        if h is None:
            h = node.get("thickness")
        x = float(x) if isinstance(x, (int, float)) and not isinstance(x, bool) else 0.0
        y = float(y) if isinstance(y, (int, float)) and not isinstance(y, bool) else 0.0
        w = float(w) if isinstance(w, (int, float)) and not isinstance(w, bool) else 0.0
        h = float(h) if isinstance(h, (int, float)) and not isinstance(h, bool) else 0.0
        box = [x, y, x + w, y + h]
        if bounds is None:
            bounds = box
        else:
            bounds = [min(bounds[0], box[0]), min(bounds[1], box[1]),
                      max(bounds[2], box[2]), max(bounds[3], box[3])]
    return bounds


def unique_name(children_out, base, extra=None):
    used = _collect_names(children_out)
    if extra:
        used.update(extra)
    n = 2
    while True:
        candidate = "%s (%d)" % (base, n)
        if candidate not in used:
            return candidate
        n += 1


def finalize_interactions(ctx, frame_name, children_out):
    for entry in sorted(ctx.get("pending") or [], key=lambda e: e.get("seq", e.get("start", 0))):
        links = entry.get("links") or []
        if not links:
            continue
        candidates = entry.get("nodes")
        if candidates is None:
            candidates = children_out[entry["start"]:entry.get("end", entry["start"] + 1)]
        if not candidates:
            ctx["interactions_skipped"] += len(links)
            warn(ctx, "%s: OnClick 跳转未迁移（元件未生成可寻址图层）" % entry["name"])
            continue
        shapes = [c for c in candidates if c.get("kind") in _ADDRESSABLE_KINDS]
        node = shapes[0] if shapes else candidates[0]
        name = node.get("name") or entry["name"]
        if [c.get("name") for c in _walk_nodes(children_out)].count(name) > 1:
            name = unique_name(children_out, name)
            node["name"] = name
        link = links[0]
        ctx["spec_interactions"].append({
            "page": frame_name, "widget": name, "event": "OnClick",
            "target": link["page"], "window": link["window"],
        })
        ctx["interactions"] += 1
    ctx["pending"] = []


def emit_object(obj, ctx, offsets, depth, out, masters, html_map=None, dom_id=None):
    if not isinstance(obj, dict):
        return
    if is_contained(obj):
        ctx["hidden"] += 1
        skip_interactions(ctx, str(obj.get("label") or obj.get("name") or obj.get("id") or "object"),
                          gather_interaction_defs(obj, ctx), "包含型元件上的交互暂不迁移，已跳过")
        return
    if obj.get("visible") is False:
        ctx["hidden"] += 1
        skip_interactions(ctx, str(obj.get("label") or obj.get("name") or obj.get("id") or "object"),
                          gather_interaction_defs(obj, ctx), "隐藏元件上的交互暂不迁移，已跳过")
        return
    otype = str(obj.get("type", ""))
    widget = str(obj.get("widgetType", ""))
    if otype == "Axure:Page":
        return
    style = style_of(obj)
    if widget == "Axure:ReferenceDiagramObject" or obj.get("referenceMaster") or obj.get("masterId") or obj.get("master"):
        skip_interactions(ctx, str(obj.get("label") or obj.get("name") or obj.get("id") or "object"),
                          gather_interaction_defs(obj, ctx), "母版引用上的交互暂不迁移，已跳过")
        expand_master(obj, ctx, offsets, depth, out, masters)
        ctx["masters"] += 1
        return
    states = obj.get("states")
    if isinstance(states, list) and states:
        panel_label = str(obj.get("label") or obj.get("name") or obj.get("id") or "panel")
        skip_interactions(ctx, panel_label,
                          gather_interaction_defs(obj, ctx), "动态面板上的交互暂不迁移，已跳过")
        if len(states) > 1:
            warn(ctx, "%s: 动态面板含 %d 个状态，已按状态分组静态输出（不支持状态切换）" % (panel_label, len(states)))
        # 面板内元件坐标相对面板原点，需把面板位置叠加到 offsets 上
        plx, ply, plw, plh = location_of(obj, style)
        scale = ctx["scale"]
        if ctx["relative"]:
            panel_left = (offsets[0] + plx) * scale
            panel_top = (offsets[1] + ply) * scale
            child_offsets = (offsets[0] + plx, offsets[1] + ply)
        else:
            panel_left = plx * scale
            panel_top = ply * scale
            child_offsets = offsets
        panel_left = round(panel_left, 2)
        panel_top = round(panel_top, 2)
        panel_w = round(plw * scale, 2)
        panel_h = round(plh * scale, 2)
        gap = round(16 * scale, 2)
        cursor_top = panel_top
        for index, state in enumerate(states):
            if not isinstance(state, dict):
                warn(ctx, "%s: 第 %d 个状态无法解析，已跳过" % (panel_label, index + 1))
                continue
            raw_name = state.get("name") or state.get("label") or "状态%d" % (index + 1)
            base = "%s · %s" % (panel_label, raw_name)
            taken = _collect_names(out)
            group_name = base if base not in taken else unique_name(out, base, taken)
            temp = []
            p0 = len(ctx["pending"])
            body = state.get("diagram", state)
            for child in (body.get("objects") if isinstance(body, dict) else []) or []:
                emit_object(child, ctx, child_offsets, depth, temp, masters, html_map)
            for entry in ctx["pending"][p0:]:
                if "nodes" not in entry:
                    start = entry.get("start", 0)
                    entry["nodes"] = temp[start:entry.get("end", start + 1)]
            if cursor_top != panel_top:
                _shift_nodes(temp, round(cursor_top - panel_top, 2))
            bounds = _nodes_union_bbox(temp)
            if bounds is None:
                gx, gy, gw, gh = panel_left, cursor_top, panel_w, panel_h
            else:
                gx = min(panel_left, bounds[0])
                gy = min(cursor_top, bounds[1])
                right = max(panel_left + panel_w, bounds[2])
                bottom = max(cursor_top + panel_h, bounds[3])
                gw, gh = right - gx, bottom - gy
            out.append({
                "kind": "group", "name": group_name,
                "x": round(gx, 2), "y": round(gy, 2), "w": round(gw, 2), "h": round(gh, 2),
                "children": temp,
            })
            cursor_top = round(cursor_top + gh + gap, 2)
        ctx["panels"] += 1
        return
    if depth > 24:
        warn(ctx, "元件嵌套超过 24 层，已截断（%s）" % (obj.get("label") or obj.get("name") or obj.get("id")))
        return
    where = str(obj.get("label") or obj.get("name") or obj.get("id") or "object")
    rotation = rotation_of(obj)
    if rotation:
        warn(ctx, "%s: 旋转 %.1f°，已忽略（按轴对齐输出）" % (where, rotation))
    lx, ly, lw, lh = location_of(obj, style)
    if ctx["relative"]:
        x = offsets[0] + lx
        y = offsets[1] + ly
    else:
        x, y = lx, ly
    scale = ctx["scale"]
    box = (round(x * scale, 2), round(y * scale, 2), round(lw * scale, 2), round(lh * scale, 2))
    kind = classify(obj)
    fill = fill_of(obj, ctx, where)
    border = border_of(obj, ctx, where)
    corners = corners_of(obj)
    gradient = fill if fill and fill.get("kind") == "gradient" else None
    text = text_of(obj) or (html_map.get(dom_id, "") if dom_id else "")
    own_start = len(out)

    if kind == "image" or (fill and fill.get("kind") == "image"):
        key = resolve_image(obj, ctx["root"], ctx, where)
        if key:
            out.append({"kind": "image", "name": where, "imageKey": key, "x": box[0], "y": box[1], "w": box[2], "h": box[3]})
            ctx["images"] += 1
        else:
            out.append({"kind": "rect", "name": where + "（图片占位）", "x": box[0], "y": box[1], "w": box[2], "h": box[3], "fill": "#E5E5E5"})
            ctx["images_degraded"] += 1
            if text.strip():
                emit_text(obj, box, ctx, out, html_map, dom_id)
    elif kind == "line":
        color = color_of(ctx, style_of(obj).get("lineColor") or style_of(obj).get("borderColor"), where) or DEFAULT_LINE_COLOR
        thickness = round(max(lh, (border or {}).get("thickness", 1) or 1), 2)
        out.append({"kind": "hline", "name": where, "x": box[0], "y": box[1], "w": box[2], "thickness": thickness, "color": color})
        ctx["lines"] += 1
    elif kind == "circle":
        baked_border = None
        if border and gradient:
            baked_border = {"color": border["color"], "thickness": round(border["thickness"] * scale, 2)}
        if gradient and emit_gradient(where, box, gradient, ctx, out, ellipse=True, border=baked_border):
            if text.strip():
                emit_text(obj, box, ctx, out, html_map, dom_id)
        elif gradient or fill or border:
            child = {"kind": "circle", "name": where, "x": box[0], "y": box[1], "w": box[2], "h": box[3]}
            if gradient:
                child["name"] = where + "（渐变占位）"
                child["fill"] = gradient_fallback(gradient)
            elif fill and fill.get("kind") == "solid":
                child["fill"] = fill["color"]
            if border:
                child["border"] = border
            out.append(child)
            ctx["shapes"] += 1
            if text.strip():
                emit_text(obj, box, ctx, out, html_map, dom_id)
        elif text.strip():
            emit_text(obj, box, ctx, out, html_map, dom_id)
        else:
            ctx["empty"] += 1
    else:
        if gradient:
            baked_border = {"color": border["color"], "thickness": round(border["thickness"] * scale, 2)} if border else None
            if not emit_gradient(where, box, gradient, ctx, out,
                                 corners=round(corners * scale, 2), border=baked_border):
                child = {"kind": "rect", "name": where + "（渐变占位）", "x": box[0], "y": box[1],
                         "w": box[2], "h": box[3], "fill": gradient_fallback(gradient)}
                if border:
                    child["border"] = border
                if corners:
                    child["corners"] = corners
                out.append(child)
                ctx["shapes"] += 1
            if text.strip():
                emit_text(obj, box, ctx, out, html_map, dom_id)
        else:
            fill_visible = bool(fill and fill.get("kind") == "solid" and fill.get("color") != WHITE)
            if fill_visible or border or corners:
                child = {"kind": "rect", "name": where, "x": box[0], "y": box[1], "w": box[2], "h": box[3]}
                if fill_visible:
                    child["fill"] = fill["color"]
                if border:
                    child["border"] = border
                if corners:
                    child["corners"] = corners
                out.append(child)
                ctx["shapes"] += 1
            if text.strip():
                emit_text(obj, box, ctx, out, html_map, dom_id)
            elif not (fill_visible or border or corners):
                ctx["empty"] += 1

    own_end = len(out)
    links = []
    for definition in gather_interaction_defs(obj, ctx):
        if definition["event"] != "OnClick":
            ctx["interactions_skipped"] += len(definition["actions"])
            warn(ctx, "%s: 事件 %s 暂不迁移，已跳过" % (where, definition["event"]))
            continue
        for action in definition["actions"]:
            if not isinstance(action, dict):
                ctx["interactions_skipped"] += 1
                warn(ctx, "%s: OnClick 动作无法解析，已跳过" % where)
                continue
            verb = str(action.get("action") or "").strip().lower()
            if verb not in _LINK_VERBS:
                ctx["interactions_skipped"] += 1
                warn(ctx, "%s: 动作 %r 暂不迁移，已跳过" % (where, action.get("action")))
                continue
            resolved, reason = resolve_link(action, ctx, where)
            if resolved is None:
                ctx["interactions_skipped"] += 1
                warn(ctx, "%s: %s" % (where, reason))
                continue
            links.append({"page": resolved[0], "window": resolved[1]})
    if links:
        if len(links) > 1:
            ctx["interactions_skipped"] += len(links) - 1
            warn(ctx, "%s: OnClick 含 %d 个页面跳转，仅迁移第一个" % (where, len(links)))
        ctx["pending"].append({
            "start": own_start, "end": own_end, "name": where,
            "event": "OnClick", "links": links[:1], "seq": len(ctx["pending"]),
        })

    children_map = ctx["children"]
    for child_id in children_map.get(str(obj.get("id")), []):
        child = ctx["by_id"].get(child_id)
        if isinstance(child, dict):
            emit_object(child, ctx, (x, y), depth + 1, out, masters, html_map, child_id)


def build_frame(page_record, ctx, masters):
    data = None
    try:
        data = load_js_object(page_record["dataPath"], "loadCurrentPage")
    except ValueError as exc:
        fail("页面数据解析失败（%s）: %s" % (page_record["dataPath"], exc))
    page = data.get("page") if isinstance(data, dict) and isinstance(data.get("page"), dict) else {}
    interaction_map = data.get("interactionMap") if isinstance(data, dict) else None
    if not isinstance(interaction_map, dict):
        nested = page.get("interactionMap")
        interaction_map = nested if isinstance(nested, dict) else {}
    ctx["interaction_map"] = interaction_map
    ctx["pending"] = []
    diagram = page.get("diagram") if isinstance(page.get("diagram"), dict) else {}
    objects = diagram.get("objects")
    if not isinstance(objects, list):
        objects = page.get("objects") if isinstance(page.get("objects"), list) else []
    if not objects:
        fail("页面「%s」未找到元件（page.diagram.objects 为空）" % page_record["name"])
    by_id, children, roots = build_hierarchy(objects, page)
    if not children:
        warn(ctx, "页面「%s」未找到 objectPaths 层级信息，按绝对坐标输出（嵌套元件可能重叠）" % page_record["name"])
        ctx["relative"] = False
    else:
        ctx["relative"] = True
    ctx["by_id"] = by_id
    ctx["children"] = children
    html_map = html_text_map(page_record["htmlPath"], ctx)
    children_out = []
    for root_id in roots:
        obj = by_id.get(root_id)
        if isinstance(obj, dict):
            emit_object(obj, ctx, (0.0, 0.0), 0, children_out, masters, html_map, root_id)
    finalize_interactions(ctx, page_record["name"], children_out)
    page_style = page.get("style") if isinstance(page.get("style"), dict) else {}
    page_fill = None
    for key in ("fill", "background", "backgroundColor"):
        if key in page_style:
            value = page_style.get(key)
            page_fill = color_of(ctx, value.get("color") if isinstance(value, dict) else value, "page")
            if page_fill:
                break
    right = max((c.get("x", 0) + c.get("w", 0) for c in children_out), default=0)
    bottom = max((c.get("y", 0) + c.get("h", 0) for c in children_out), default=0)
    width = max(round(right, 2), 1)
    height = max(round(bottom, 2), 1)
    return {
        "name": page_record["name"],
        "x": 0, "y": 0,
        "w": width, "h": height,
        "bg": page_fill or WHITE,
        "children": children_out,
    }


def main():
    parser = argparse.ArgumentParser(description="Axure HTML 导出 → axvg spec.json（离线、纯标准库）")
    parser.add_argument("input", help="Axure「生成 HTML 文件」导出目录，或其 .zip")
    parser.add_argument("-o", "--output", help="输出 spec.json 路径")
    parser.add_argument("--page", help="按页面名称或 url 选择（默认第一个页面）")
    parser.add_argument("--list", action="store_true", help="仅列出页面后退出")
    parser.add_argument("--all-pages", action="store_true", help="导出全部页面（画布内纵向排布）")
    parser.add_argument("--scale", type=float, default=1.0, help="坐标缩放（默认 1.0）")
    args = parser.parse_args()

    if args.scale <= 0:
        fail("--scale 必须为正数")
    ctx = {
        "scale": args.scale, "warnings": [], "spec_images": {}, "cleanup": [],
        "text": 0, "images": 0, "images_degraded": 0, "gradients": 0, "shapes": 0, "lines": 0,
        "hidden": 0, "empty": 0, "masters": 0, "panels": 0,
        "relative": True, "by_id": {}, "children": {}, "root": "",
        "interactions": 0, "interactions_skipped": 0, "spec_interactions": [],
        "interaction_map": {}, "pending": [], "pages_by_name": {}, "pages_by_url": {},
    }
    try:
        root = prepare_source(args.input, ctx)
        ctx["root"] = root
        pages = discover_pages(root, ctx)
        if not pages:
            fail("导出目录中未找到任何页面（data/document.js 与 files/*/data.js 均为空）")
        if args.list:
            print(json.dumps({"pages": [
                {"index": i, "name": p["name"], "url": p["url"], "data": p["dataPath"]}
                for i, p in enumerate(pages)]}, ensure_ascii=False, indent=2))
            return
        ctx["pages_by_name"] = {p["name"]: p for p in pages}
        by_url = {}
        for p in pages:
            by_url[p["url"]] = p
            by_url[os.path.basename(p["url"])] = p
        ctx["pages_by_url"] = by_url
        if not args.output:
            fail("缺少 -o/--output（或先用 --list 查看可用页面）")
        masters = load_masters(ctx.get("document"), ctx)
        if args.all_pages:
            selected = pages
        elif args.page:
            selected = [p for p in pages if args.page in (p["name"], p["url"])]
            if not selected:
                fail("未找到页面 %r；可用：%s" % (args.page, ", ".join(
                    "%s(%s)" % (p["name"], p["url"]) for p in pages)))
            selected = selected[:1]
        else:
            selected = pages[:1]
        spec_frames = []
        offset_y = 0.0
        for record in selected:
            ctx["relative"] = True
            frame = build_frame(record, ctx, masters)
            if args.all_pages:
                frame["y"] = offset_y
                offset_y += frame["h"] + 40
            spec_frames.append(frame)
        spec = {"frames": spec_frames}
        if ctx["spec_images"]:
            spec["images"] = ctx["spec_images"]
        if ctx["spec_interactions"]:
            spec["interactions"] = ctx["spec_interactions"]
        out_path = os.path.abspath(args.output)
        with open(out_path, "w", encoding="utf-8") as f:
            json.dump(spec, f, ensure_ascii=False, indent=2)
        print(json.dumps({
            "spec": out_path,
            "pages": [{"name": p["name"], "url": p["url"]} for p in selected],
            "frames": len(spec_frames),
            "children": sum(len(f["children"]) for f in spec_frames),
            "text": ctx["text"],
            "shapes": ctx["shapes"],
            "lines": ctx["lines"],
            "images": ctx["images"],
            "images_degraded": ctx["images_degraded"],
            "gradients": ctx["gradients"],
            "vectors_skipped": 0,
            "hidden_skipped": ctx["hidden"],
            "empty_skipped": ctx["empty"],
            "masters_expanded": ctx["masters"],
            "panels": ctx["panels"],
            "interactions": ctx["interactions"],
            "interactions_skipped": ctx["interactions_skipped"],
            "warnings": ctx["warnings"],
        }, ensure_ascii=False, indent=2))
    finally:
        for tmp in ctx["cleanup"]:
            shutil.rmtree(tmp, ignore_errors=True)


if __name__ == "__main__":
    main()
