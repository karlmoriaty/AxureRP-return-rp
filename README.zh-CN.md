<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/readme-editorial-dark.svg">
  <img src="assets/readme/readme-editorial-light.svg" alt="return_rp —— AI 起草，Axure 收尾。把截图或需求变成可继续编辑的原生 .rp。" width="100%">
</picture>

<div align="center">

<br>

**输入一张截图或一段需求，得到一个可编辑的原生 `.rp`。**

[成品案例](#cases)　·　[开始使用](#quickstart)　·　[English](README.md)

</div>

<br>

## 一句话，说清楚它是什么

> **AI 负责起稿，你负责定稿，Axure 负责收尾。**<br>
> 把一张截图或一段需求写成 RP/1 文本源码，再编译成每个元件都还能继续改的**原生 Axure `.rp`**。

<br>

<a id="cases"></a>

## 两个跑通的成品案例

每个案例都是一套完整的多页原型，均由 RP/1 源码编译为原生 `.rp`。

### 案例一 · Claude 注册登录原型

**8 页 · 290 元件 · 69 交互** · `claude.rp1` → `claude.rp`

<p align="center">
  <img src="assets/readme/case-claude-home.png" alt="Claude 注册登录原型 —— 首页" width="100%">
</p>
<p align="center">
  <img src="assets/readme/case-claude-flow.png" alt="Claude 注册登录原型 —— 交互流程图" width="100%">
</p>

<p><sub><b>Claude</b> 为课程作业原型，界面风格参考 claude.com，与 Anthropic 无隶属关系。</sub></p>

<br>

### 案例二 · Typewolf 复刻

**12 页 · 561 元件 · 66 交互** · `typewolf.rp1` → `typewolf.rp`

<p align="center">
  <img src="assets/readme/case-typewolf-axure-home.png" alt="Typewolf 复刻 —— 在 Axure RP 9 中打开" width="100%">
</p>
<p align="center">
  <img src="assets/readme/case-typewolf-axure-flow.png" alt="Typewolf 复刻 —— 在 Axure RP 9 中查看登录流程" width="100%">
</p>

<p><sub><b>Typewolf</b> 为以 typewolf.com 为蓝本的学习性复刻，与 Typewolf 无隶属关系。</sub></p>

<br>

<a id="workflow"></a>

## 只有一条链路

```mermaid
flowchart LR
  A["截图 / 需求"] --> B["RP/1 源码"]
  B --> C["原生 .rp"]
  C --> D["在 Axure 里继续编辑"]
```

**RP/1** 是单一事实源：页面、布局、组件、变量和交互都写在同一份可 diff、可评审、能按图层回改的文本里。

```text
rp/1 target=11 name="Journal" domain=mobile

page #home name="Discover"
  phone-shell #shell gap=16
    card #bird title="Kingfisher"
      actionText="Record" goto="notes"

page #notes name="Journal"
  input #note value="I saw a kingfisher."
  button #back "Back" goto="home"
```

[RP/1 语法参考](references/rp-language.md)　↗　[Agent Skill](SKILL.md)　↗　[Studio 工作流](docs/studio-design-workflow.md)

<br>

<a id="quickstart"></a>

## 开始使用

环境要求：**Node.js 18+**、**Python 3.10+**；原生编译、保存重开与预览需要本机装有 Axure RP 9 或 RP 11。

```sh
git clone https://github.com/karlmoriaty/AxureRP-return-rp.git
cd AxureRP-return-rp
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
npm ci
```

Windows PowerShell：

```powershell
git clone https://github.com/karlmoriaty/AxureRP-return-rp.git
cd AxureRP-return-rp
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
npm ci
```

随后在仓库根目录运行 CLI / MCP：

```sh
node bin/axure.mjs --help
node bin/mcp.mjs
```

然后把需求交给你的 Agent，或通过 `studio_open_project` 打开 Studio 画布。Windows 细节、空白模板与 MCP 客户端配置见 [MCP 原型工作流](references/mcp-prototype.md) 与 [SKILL.md](SKILL.md)。

<br>

## 更多能力

门面只讲一件事：**截图 / 需求 → 可编辑原生 `.rp`**。其余能力汇总在[能力参考](references/capabilities.md)：

- **Axure RP 9 / RP 11 双向对齐** —— 同一套流水线覆盖两个版本
- **Figma 导入 · Axure HTML 导出目录导入**
- **PRD 导出（`prd-export`）· 单文件分享页（`share-export`）· HTML / CSS / JS 导出**
- **Studio 画布 · CLI · 90+ MCP 工具**（28 个 `studio_*`）· 面向 Claude / ChatGPT / DeepSeek 等 Agent 的 Skills
- **三层验证** —— 结构检查、浏览器交互、Axure 保存重开

<br>

## 常见问题

<details>
<summary><b>必须装 Axure 吗？</b></summary>

只有原生生成、保存重开和自动预览需要本机 Axure。Studio、浏览器预览、PRD 导出与分享页只需要 Node.js 与 Python 依赖。请自己保存一个单页空白工程，并把 `AXURE_BLANK_TEMPLATE_RP9` / `AXURE_BLANK_TEMPLATE_RP11` 指向它。

</details>

<details>
<summary><b>生成的原型是 100% 还原吗？</b></summary>

文字、按钮、输入框和布局会成为独立原生元件，支持的交互一并交付。部分效果使用嵌入位图；字体、预览与渲染取决于宿主。验证分三层：结构检查、浏览器行为、再是 Axure 保存重开。

</details>

<details>
<summary><b>默认生成哪个 Axure 版本？</b></summary>

RP 11。在 RP/1 头部写 `target=9` 或设置 `AXURE_TARGET_VERSION=9` 可切到 RP 9。两个版本共用同一套 CLI、MCP 工具与 Studio。

</details>

<br>

## 来源

本项目基于 LilZeeCN/zee-rp（https://github.com/LilZeeCN/zee-rp. commit b3a67093）二次开发。核心部分原生 .rp 引擎、RP9 描述语言及 Studio 画布基础架构源自 zee-rp，除此之外其他扩展与维护均由 karlmoriaty 完成。

<br>

---

<div align="center">

[**反馈与需求**](https://github.com/karlmoriaty/AxureRP-return-rp/issues)　·　[Agent Skill](SKILL.md)　·　[贡献指南](CONTRIBUTING.md)　·　[更新日志](CHANGELOG.md)　·　[发布版本](https://github.com/karlmoriaty/AxureRP-return-rp/releases)　·　[MIT 协议](LICENSE)

<sub>由 <a href="https://github.com/karlmoriaty">karlmoriaty</a> 开发 · 与 Axure 无隶属关系 · QQ 邮箱：3070687583@qq.com</sub>

</div>
