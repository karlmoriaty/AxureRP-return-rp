# Figma 设计稿转 Axure 原型

`scripts/figma.py`（纯标准库、离线、不联网、不接触 PAT）把 Figma 节点 JSON 转成 axvg 规格 `spec.json`，再由 `axvg.mjs build` 编译为 Axure 剪贴板 JSON，粘贴后得到可编辑的矩形、圆形、文本、分隔线与图片元件。`trace.mjs figma` 是它的 Node 封装，与 `share/draft` 同一套路径白名单与受保护文件校验。

## 准备输入 JSON

三种结构自动识别，任选其一：

- REST：`GET /v1/files/:key/nodes?ids=1:2` 的响应（`{"nodes": {...}}`）
- REST：`GET /v1/files/:key` 的响应（`{"document": {...}}`）
- 插件导出或手工裁剪的裸节点 / 节点数组

仓库内置样例：`examples/figma/sample-frame.json`（`1:2` "ProfileCard"，400×320，含文本、圆角卡片、阴影、图片填充、矢量图标各一）。

## 转换与构建

先列出可用 frame，再转换并构建：

```sh
node scripts/trace.mjs figma examples/figma/sample-frame.json --list
node scripts/trace.mjs figma examples/figma/sample-frame.json -o outputs/figma/profile.spec.json --frame ProfileCard
node scripts/axvg.mjs build outputs/figma/profile.spec.json -o outputs/figma/profile.axvg.json
```

`--frame` 接受 id 或名称（默认第一个）；`--all-frames` 导出全部 frame 并保留原始绝对坐标；`--scale` 是设计稿倍数（2x 稿传 `0.5` 或按需 `2`）。

图片填充需要 sidecar 才能还原 bitmap：`--images sidecar.json`（`{"imageRef": "<base64>"}`，允许 `data:` 前缀）。缺少 sidecar 时对应区域落为 `#E5E5E5` 占位矩形，并在输出摘要 `images_degraded` 中计数。

## 保存为 `.rp`

构建产物是剪贴板 JSON，不是原生文件。RP9 中打开新工作工程后执行：

```sh
python3 tools/rp9_place.py /absolute/path/to/new-working-project.rp --axvg outputs/figma/profile.axvg.json
```

RP11 使用 `node scripts/axvg.mjs paste outputs/figma/profile.axvg.json --version 11` 后在 Axure 保存。

## 降级与局限

转换器不静默丢信息，所有降级都写入输出摘要的 `warnings`：

- 线性 / 径向渐变（`GRADIENT_LINEAR` / `GRADIENT_RADIAL`）栅格化为 PNG 位图并以图片元件写入，计入 `gradients`（圆角与描边烘焙进位图；渐变上的阴影丢弃并告警）；其余渐变类型只取首个色标并告警；颜色 alpha < 1 丢弃（Axure 剪贴板仅支持 6 位十六进制）
- `VECTOR` / `BOOLEAN_OPERATION` / `STAR` / `POLYGON` / `SLICE` 跳过并计数（`vectors_skipped`）
- 旋转 > 0.5° 按轴对齐输出；隐藏节点跳过（`hidden_skipped`）
- 字体统一 Inter 四档（400/500/600/700），Figma 600 编码为 Semi Bold
- 文本保留 `lineHeight`（px 行框；`lineHeightUnit=AUTO` 时不指定，`lineHeightPercent` 按字号折算为 px）与 `letterSpacing`（px，可为负）；无法解析的值忽略并写入 `warnings`。`axvg.mjs build` 把行高换算为原生段落 LineSpacing（pt = px × 0.75，缺省 0 为自动行距），字距写入 inline `characterSpacing`
- `GROUP` 只作为容器递归，不产生自身形状；自动布局已展开为绝对坐标，不再保留约束关系

Figma 原型交互（Prototype 连线、Variants、组件属性）不在转换范围，需在 Axure 中重新绑定交互。
