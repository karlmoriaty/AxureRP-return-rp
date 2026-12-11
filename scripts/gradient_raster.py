"""渐变栅格化：把线性/径向渐变烘焙成 PNG 位图。

原生写入管线（native-scene）只接受纯色与图片填充，type=2 的渐变填充会直接
fail('unsupported fill')。因此导入侧（figma.py / axure_html.py）把渐变栅格化成
位图，登记到 spec.images，再以 image 子节点输出——效果保真，且不触碰原生写入器。

设计约定：
- 纯标准库（struct/zlib），确定性输出（相同输入 → 相同字节）。
- 圆角与描边一并烘焙进位图（ImageBox 的圆角由 native 侧强制为 0）。
- 位图边长上限 MAX_BITMAP_SIDE，缩放上限 MAX_SCALE，避免超大元件炸内存。
- 输入不合法（色标不足、尺寸非正、渐变轴退化）返回 None，由调用方降级并告警。
"""

import math
import struct
import zlib

MAX_BITMAP_SIDE = 512
MAX_SCALE = 2.0
MIN_SIDE = 2


def _parse_hex(value):
    if not isinstance(value, str):
        return None
    s = value.strip()
    if s.startswith("#"):
        s = s[1:]
    if len(s) != 6:
        return None
    try:
        return (int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16))
    except ValueError:
        return None


def _norm_stops(stops):
    """归一化色标：offset 夹到 0..1 并排序；颜色必须是 6 位十六进制。"""
    if not isinstance(stops, list):
        return None
    parsed = []
    for stop in stops:
        if not isinstance(stop, dict):
            continue
        rgb = _parse_hex(stop.get("color"))
        if rgb is None:
            continue
        offset = stop.get("offset", 0.0)
        if not isinstance(offset, (int, float)):
            continue
        alpha = stop.get("alpha", 1.0)
        if not isinstance(alpha, (int, float)):
            alpha = 1.0
        parsed.append({
            "offset": min(max(float(offset), 0.0), 1.0),
            "rgb": rgb,
            "alpha": min(max(float(alpha), 0.0), 1.0),
        })
    if len(parsed) < 2:
        return None
    parsed.sort(key=lambda item: item["offset"])
    return parsed


def _sample(stops, t):
    """分段线性插值；返回 (r, g, b, a)，各分量 0..1。"""
    if t <= stops[0]["offset"]:
        first = stops[0]
        return first["rgb"][0] / 255.0, first["rgb"][1] / 255.0, first["rgb"][2] / 255.0, first["alpha"]
    last = stops[-1]
    if t >= last["offset"]:
        return last["rgb"][0] / 255.0, last["rgb"][1] / 255.0, last["rgb"][2] / 255.0, last["alpha"]
    for index in range(1, len(stops)):
        right = stops[index]
        if t <= right["offset"]:
            left = stops[index - 1]
            span = right["offset"] - left["offset"]
            k = 0.0 if span <= 0 else (t - left["offset"]) / span
            return (
                (left["rgb"][0] + (right["rgb"][0] - left["rgb"][0]) * k) / 255.0,
                (left["rgb"][1] + (right["rgb"][1] - left["rgb"][1]) * k) / 255.0,
                (left["rgb"][2] + (right["rgb"][2] - left["rgb"][2]) * k) / 255.0,
                left["alpha"] + (right["alpha"] - left["alpha"]) * k,
            )
    return last["rgb"][0] / 255.0, last["rgb"][1] / 255.0, last["rgb"][2] / 255.0, last["alpha"]


def _coverage(sd):
    """有符号距离 → 覆盖率，约 1px 羽化（sd<0 在形状内部）。"""
    value = 0.5 - sd
    return 0.0 if value <= 0.0 else (1.0 if value >= 1.0 else value)


def _rounded_rect_sd(px, py, width, height, radius):
    half_w = width / 2.0
    half_h = height / 2.0
    r = min(max(radius, 0.0), min(half_w, half_h))
    qx = abs(px - half_w) - (half_w - r)
    qy = abs(py - half_h) - (half_h - r)
    outside = math.hypot(max(qx, 0.0), max(qy, 0.0))
    inside = min(max(qx, qy), 0.0)
    return outside + inside - r


def _ellipse_sd(px, py, width, height):
    a = max(width / 2.0, 1e-6)
    b = max(height / 2.0, 1e-6)
    nx = (px - a) / a
    ny = (py - b) / b
    norm = math.hypot(nx, ny)
    return (norm - 1.0) * min(a, b)


def _point(value, default=0.0):
    if isinstance(value, dict):
        x = value.get("x", default)
        y = value.get("y", default)
        if isinstance(x, (int, float)) and isinstance(y, (int, float)):
            return float(x), float(y)
    return None


def _t_value(gtype, px, py, start, end):
    if gtype == "linear":
        dx = end[0] - start[0]
        dy = end[1] - start[1]
        length_sq = dx * dx + dy * dy
        if length_sq <= 1e-9:
            return None
        return ((px - start[0]) * dx + (py - start[1]) * dy) / length_sq
    radius = math.hypot(end[0] - start[0], end[1] - start[1])
    if radius <= 1e-9:
        return None
    return math.hypot(px - start[0], py - start[1]) / radius


def _byte(value):
    scaled = int(round(value * 255.0))
    return 0 if scaled < 0 else (255 if scaled > 255 else scaled)


def _png(rows, width, height):
    raw = b"".join(b"\x00" + row for row in rows)

    def chunk(tag, data):
        body = tag + data
        return struct.pack(">I", len(data)) + body + struct.pack(">I", zlib.crc32(body) & 0xFFFFFFFF)

    ihdr = struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0)
    return (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", ihdr)
        + chunk(b"IDAT", zlib.compress(raw, 9))
        + chunk(b"IEND", b"")
    )


def rasterize(gradient, width, height, corners=0.0, border=None, ellipse=False):
    """栅格化渐变填充，返回 PNG 字节；输入不合法时返回 None。

    gradient: {"type": "linear"|"radial", "stops": [...], "from": {"x","y"}, "to": {"x","y"}}
              stops 项为 {"offset": 0..1, "color": "#RRGGBB", "alpha": 0..1}
    width/height: 元件尺寸（px，允许小数）
    corners: 圆角半径（px），ellipse=True 时忽略
    border: {"color": "#RRGGBB", "thickness": px}，随渐变一起烘焙
    """
    if not isinstance(gradient, dict):
        return None
    gtype = gradient.get("type")
    if gtype not in ("linear", "radial"):
        return None
    if not isinstance(width, (int, float)) or not isinstance(height, (int, float)):
        return None
    width = float(width)
    height = float(height)
    if width <= 0 or height <= 0:
        return None
    stops = _norm_stops(gradient.get("stops"))
    if stops is None:
        return None
    start = _point(gradient.get("from"))
    end = _point(gradient.get("to"))
    if start is None or end is None:
        return None

    scale = min(MAX_SCALE, MAX_BITMAP_SIDE / max(width, height))
    pix_w = max(MIN_SIDE, int(round(width * scale)))
    pix_h = max(MIN_SIDE, int(round(height * scale)))
    step_x = width / pix_w
    step_y = height / pix_h

    radius = 0.0 if not isinstance(corners, (int, float)) else float(corners)
    border_rgb = None
    border_width = 0.0
    if isinstance(border, dict):
        border_rgb = _parse_hex(border.get("color"))
        thickness = border.get("thickness")
        if border_rgb is not None and isinstance(thickness, (int, float)) and thickness > 0:
            border_width = float(thickness)
        else:
            border_rgb = None

    rows = []
    for row in range(pix_h):
        py = (row + 0.5) * step_y
        line = bytearray()
        for col in range(pix_w):
            px = (col + 0.5) * step_x
            if ellipse:
                sd = _ellipse_sd(px, py, width, height)
            else:
                sd = _rounded_rect_sd(px, py, width, height, radius)
            shape_alpha = _coverage(sd)
            ring_alpha = 0.0
            if border_rgb is not None:
                ring = border_width / 2.0 + 0.5 - abs(sd)
                ring_alpha = 0.0 if ring <= 0.0 else (1.0 if ring >= 1.0 else ring)
            if shape_alpha <= 0.0 and ring_alpha <= 0.0:
                line += b"\x00\x00\x00\x00"
                continue
            t = _t_value(gtype, px, py, start, end)
            if t is None:
                return None
            sr, sg, sb, sa = _sample(stops, min(max(t, 0.0), 1.0))
            gr, gg, gb = sr * 255.0, sg * 255.0, sb * 255.0
            ga = sa * shape_alpha
            if ring_alpha > 0.0:
                br, bg, bb = border_rgb[0] / 255.0, border_rgb[1] / 255.0, border_rgb[2] / 255.0
                blue = 1.0 - ring_alpha
                gr = br * ring_alpha + gr * blue
                gg = bg * ring_alpha + gg * blue
                gb = bb * ring_alpha + gb * blue
                ga = ring_alpha + ga * blue
            line += bytes((
                _byte(gr),
                _byte(gg),
                _byte(gb),
                _byte(ga),
            ))
        rows.append(bytes(line))
    return _png(rows, pix_w, pix_h)
