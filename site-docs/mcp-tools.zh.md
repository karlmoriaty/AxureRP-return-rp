# MCP 工具

MCP 服务器把同一条流水线以 JSON-RPC 工具的形式暴露出来，与 CLI 能力一致。

## 连接你的客户端

```json
{
  "mcpServers": {
    "return_rp": {
      "command": "node",
      "args": ["/absolute/path/AxureRP-return-rp/bin/mcp.mjs"],
      "env": {
        "PATH": "/absolute/path/AxureRP-return-rp/.venv/bin:/usr/local/bin:/usr/bin:/bin",
        "AXURE_BLANK_TEMPLATE_RP9": "/absolute/path/my-rp9-blank.rp",
        "AXURE_BLANK_TEMPLATE_RP11": "/absolute/path/my-rp11-blank.rp"
      }
    }
  }
}
```

`PATH` 必须包含装好依赖的 Python 解释器。必要时在 `command` 里写 Node 的绝对路径。升级后要重连客户端——工具 schema 只在连接时读取。

## 开始一个会话

| 工具 | 用途 |
|---|---|
| `studio_describe({ "topic": "workflow" })` | 读取内置工作流指引与工具作用域 |
| `studio_open_project({ "projectDir": "/abs/path/proj" })` | 打开工程并返回画布 `url` |
| `generate_prototype` | 把 RP/1 源码编译成原生 `.rp` |
| `revise_prototype` | 对已有原型应用一次改稿 |

## generate_prototype

传 `spec`（内联对象、JSON 文本或文件路径）或 `source`（`.rp1` 绝对路径）之一。

| 参数 | 默认 | 含义 |
|---|---|---|
| `output` | 必填 | 绝对或相对路径；相对路径按 `AXURE_WRITE_ROOT` 或工作目录解析 |
| `template` | 取自环境变量 | 未设 `AXURE_BLANK_TEMPLATE_*` 时显式指定空白 `.rp` |
| `overwrite` | `false` | 允许原地更新，并清理旧的 `.build-*` 目录 |
| `strictAudit` | `false` | 美学审计（字号、间距 token）报出告警时直接失败 |
| `autoHeal` | `false` | 对候选修复重编译并重跑门禁；出现新错误则整批回滚 |
| `compact` | `true` | 只返回源码、产物、预览、状态与报告路径；`false` 展开结构、事件覆盖与产物明细 |
| `async` | `false` | 立即返回作业句柄，不阻塞 |

原生生成的目标是 **RP 11**；要 RP 9 就在 spec 里传 `target: 9`，或设 `AXURE_TARGET_VERSION=9`。

## 长任务

```json
{"source": "/abs/source.rp1", "output": "/abs/prototype.rp", "strictAudit": true, "async": true}
```

调用返回 `id`、`type` 和 `status`。用 `jobs_get({ "id": ... })` 轮询，状态依次是 `queued → running → completed/failed/cancelled`。`jobs_cancel({ "id": ... })` 可取消，但已经写到磁盘的文件会留下。排队期间输入文件变了，作业会以 `E_STALE_JOB_INPUT` 失败。句柄只活在服务器进程里，进程停止即消失。

## 让源码与原生改动保持同步

每次成功生成都会写出 `<output>.baseline.json`，内含源码指纹、`.rp` 指纹，以及 `logicalId ↔ record+id` 映射。

| `sync_prototype` 模式 | 做什么 |
|---|---|
| `status` | 报告 `clean`、`source_ahead`、`native_ahead`、`diverged` 或 `untracked` |
| `lift` | 把原生侧的文字、改名、几何、样式、增删元件与简单的无条件 `OnClick` 写回源码 |
| `merge` | 三方合并后重编译；同属性冲突返回 `conflict` 与 `conflicts[]` |

用 `prefer: "source" | "native"` 或按属性给 `resolutions: { "<logicalId>:<prop>": "source" | "native" | { "value": ... } }` 解决冲突。只有需要把完整源码内联进响应时才传 `includeSpec: true`。

## 截图转原生

```json
{
  "image": "/abs/screenshot-2x.png",
  "output": "/abs/from-image.rp",
  "scale": 2,
  "page": "Home",
  "replace": ["Old text=New text"],
  "version": 11,
  "preview": "/abs/window.png"
}
```

`generate_from_image` 跑 OCR（macOS 上走 Apple Vision；其他平台回落到仅几何分层），把卡片、分隔线、图标与媒体切片提取到 `<output>.assets/`，离线写出原生 `.rp`，并附一份 `visualDiff` 摘要。传 `baseRp` 可检测原生漂移（`E_NATIVE_DRIFT_PROTECTED`）。

## Figma 节点 JSON 转原生

```json
{
  "figma": "/abs/nodes.json",
  "output": "/abs/from-figma.rp",
  "frame": "ProfileCard",
  "scale": 2,
  "version": 11
}
```

`generate_from_figma` 接受 Figma REST 的 `nodes` / 文件响应，或裸节点数组，转成 axvg 规格（`figma.py`），离线写出原生可编辑 `.rp`。`frame` 按 id 或名字挑一个画框（默认第一个）；`allFrames: true` 按原始坐标导出所有画框；`scale` 是设计倍数（2 倍图传 `0.5`）。图片填充需要 sidecar（`{"imageRef": "<base64>"}`），没有的话那些区域变成 `#E5E5E5` 占位块。线性与径向渐变填充会栅格化成 PNG 位图（圆角与描边烘焙进去）并以图片元件写入，计入 `gradients`；其他渐变类型回退首个色标并告警。隐藏节点与矢量节点跳过；每一项降级都列在响应的 `note` 里。Figma 原型链接与变体不转换。

## Axure HTML 导出转原生

```json
{
  "source": "/abs/axure-export/",
  "output": "/abs/from-html.rp",
  "page": "home.html",
  "scale": 2,
  "version": 9
}
```

`generate_from_axure_html` 读取 Axure RP「发布 → 生成 HTML 文件」的导出目录（或单页 HTML），从 `sitemap` / `data.js` / `files/` 重建元件，转成 axvg 规格（`axure_html.py`），离线写出原生可编辑 `.rp`——不需要 Axure，也不需要浏览器。`page` 按 URL 或名字挑一页；`allPages: true` 把每页作为独立画框堆叠导出（与 `page` 互斥，报 `E_AXURE_HTML_PAGE_CONFLICT`）。`pageName` 覆盖输出页名；`scale` 缩放几何。导出物是静态快照：动态面板按状态分组静态输出（每状态一个 group，首状态原位、后续状态垂直堆叠，不支持状态切换），母版展开，缺失图片变成 `#E5E5E5` 占位，没有 `objectPaths` 的页面回退绝对坐标，渐变填充栅格化成 PNG 位图（计入 `gradients`，渐变角度不迁移——按垂直方向栅格化）——每一项降级都写进 `axureHtml.warnings` 与 `note`。它需要本机 `python3`（仅标准库；否则 `E_AXURE_HTML_PYTHON`）。只有 OnClick 页面跳转（`linkWindow` → goto）会迁移成原生页面交互；其余事件、动作、外链或解析不到的目标都跳过，计入 `axureHtml.interactions_skipped` 并写进 `warnings`——绝不静默丢弃。已迁移的链接计入 `axureHtml.interactions`。

## 只查不改

`verify`、`locate`、`inspect` 与 `read_interactions` 既可以作用于活动会话，也可以传 `path: "/abs/file.rp"` 做只读检查——不会产生任何工作副本。

`read_interactions` 按交互归属分页（每页 20 条，页面接近 20 KB 时收缩）；一直用 `nextOffset` 取到 `items: []`、`returned: 0`、`nextOffset: null` 为止。

## GUI 往返

`gui_roundtrip` 通过原生宿主（Windows 用 PowerShell，macOS 用 Swift）保存、关闭、重开文件，并可选预览。传 `preview: true` 会触发 Axure 自己的 发布 → 预览，并返回 `outputSha256`。

## 失败时

失败的调用返回 `isError: true`、`status: "failed"` 与 `stage`，并且绝不会把半成品写到请求的输出路径。`diagnostics[]` 保留 `code`、`message`、`pointer`，在归属已知时再补 `pageId`、`widgetId` 或 `sourceId`。

## 相关

- [RP/1 语言](rp1-reference.md)
- [验证](verification.md)
- [常见问题排查](troubleshooting.md)
