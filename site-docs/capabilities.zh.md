# 更多能力

门面只讲一件事：**输入截图或需求，输出可编辑的原生 `.rp`**。工具箱里的其余能力都收在本页。

第一次来？先去[在线工作台](https://karlmoriaty.github.io/AxureRP-return-rp/try/)看看：把 `.rp` 拖进浏览器本地透视，或者直接点开两个成品案例。

## Axure RP 9 / RP 11 双向对齐

两个版本共用同一套 CLI、MCP 工具与 Studio。一个版本能做的事，不会在另一个版本以 `unsupported` 收场；已登记的边界要么在运行时告警，要么在写入前给出明确诊断，不静默丢弃。

- 默认目标版本为 RP 11；在 RP/1 头部写 `target=9` 或设置 `AXURE_TARGET_VERSION=9` 可切到 RP 9。
- 能力矩阵与已登记边界：[版本对齐](version-parity.md)
- 完整限制：[能力参考](https://github.com/karlmoriaty/AxureRP-return-rp/blob/main/references/capabilities.md)

## 不止截图这些输入

| 输入 | 入口 | 参考 |
| :--- | :--- | :--- |
| 截图 | `generate_from_image`、`scripts/trace.mjs` | [工作流](workflow.md) |
| 需求 / PRD / 手写 RP/1 | `generate_prototype`、`revise_prototype` | [RP/1 语言](rp1-reference.md) |
| Figma 节点 JSON | `generate_from_figma`、`scripts/trace.mjs figma` | [Figma 工作流](https://github.com/karlmoriaty/AxureRP-return-rp/blob/main/references/figma-workflow.md) |
| Axure HTML 导出目录 | `generate_from_axure_html` | [MCP 工具](mcp-tools.md) |

## 不止 `.rp` 这些交付物

| 交付物 | 命令 | 得到什么 |
| :--- | :--- | :--- |
| Markdown PRD | `node scripts/prd-export.mjs <file.rp>` | 页面结构、元件清单、交互与全局变量成文；加 `--with-notes` 才导出批注 |
| 单文件分享页 | `node scripts/share-export.mjs <file.rp> -o out.html` | 单个自包含 HTML（内联样式、脚本与数据），可托管到任意静态空间 |
| 代码导出 | Studio / MCP 导出工具 | 可独立运行的 HTML / CSS / JS，用于评审或嵌入 |

两个导出命令都只读，不改动源 `.rp`。

## Studio、CLI 与 MCP

- **Studio 画布** —— 人与 Agent 共用的设计文档：按图层查询、直接改字与调布局、运行交互场景、查看真实截图。
  [Studio](studio.md) · [设计工作流](https://github.com/karlmoriaty/AxureRP-return-rp/blob/main/docs/studio-design-workflow.md) ·
  [AI 创作](https://github.com/karlmoriaty/AxureRP-return-rp/blob/main/docs/studio-ai-authoring.md)
- **CLI** —— `return_rp`（或 `npx -y -p return_rp return_rp --help`）。
- **MCP 服务** —— 90+ 个工具，其中 28 个 `studio_*`，让 Agent 精确修改某个元件，而不是整页重来。[MCP 工具](mcp-tools.md)
- **Agent Skills** —— 仓库根 `SKILL.md` 及各 IDE 规则文件，适配 Claude、ChatGPT、DeepSeek、Cursor、Windsurf、Cline 与 Copilot。

## 三层验证

| 层 | 证明什么 | 参考 |
| :--- | :--- | :--- |
| 结构 | 零不可解析记录、零悬空引用、零结构问题 | [验证](verification.md) |
| 浏览器 | 真实点击、跳转、状态变化与断言 | [验收层级](https://github.com/karlmoriaty/AxureRP-return-rp/blob/main/docs/studio-acceptance.md) |
| Axure | 在原生宿主中保存重开与预览往返 | [原生往返](https://github.com/karlmoriaty/AxureRP-return-rp/blob/main/docs/studio-native-roundtrip.md) |

## 本地优先

一切都在你的机器上运行，设计数据不上传；在线工作台的文件解析完全在浏览器本地完成。MIT 开源。

粘贴、保存、预览或 MCP 出问题？见[常见问题排查](troubleshooting.md)与[完整排查参考](https://github.com/karlmoriaty/AxureRP-return-rp/blob/main/references/troubleshooting.md)。
