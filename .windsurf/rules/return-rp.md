---
trigger: model_decision
description: return_rp Axure toolkit — read, edit, and generate native RP 9/11 projects via CLI or MCP; read SKILL.md first
---

<!-- return_rp-adapter -->
## return_rp — Axure RP 9/11 原生原型工具链

把截图或布局规格重建为可编辑的 Axure 画布内容，把 RP/1 规格编译为原生 .rp 原型，并可直接读写 RP 9 / RP 11 工程文件；同时提供 CLI 与 MCP（stdio）两种入口。

**先读仓库根 `SKILL.md` 再动手**：它是唯一的使用说明入口（三步极速闭环、RP/1 语法、多页模板与按需参考索引）。本文件只是适配指针，不复制用法细节，避免与 SKILL.md 产生漂移。

### 启动方式

- MCP（stdio）：`npx -y -p return_rp@1.5.0 return_rp-mcp`
- CLI：`npx -y -p return_rp@1.5.0 return_rp --help`
- 完整命令清单：见 `references/commands-generated.md`（由注册表生成，含证据层级）

### 使用约定

- 先只读确认结构（`return_rp rp-read <file.rp>`），再用写入类命令改文件；写入受 `AXURE_WRITE_ROOT` 白名单与受保护路径红线约束。
- 未安装 Axure 宿主时只能使用离线能力（证据层级 structure / channel-a）；loaded / preview / gui-roundtrip 级能力需要本机 Axure。
- 需要参数细节与证据层级时回 `SKILL.md` 与 `references/` 查证，不要凭记忆猜命令参数。
