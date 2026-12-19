# return_rp

**给 AI 一张画布，把设计带回 Axure。**

把一张截图、一段需求或一份 RP/1 源码，变成还能继续编辑的原生 `.rp`，而不是又一张原型截图。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/readme-editorial-dark.svg">
  <img src="assets/readme/readme-editorial-light.svg" alt="return_rp —— AI 起草，Axure 收尾。把截图、需求或 RP/1 源码变成可继续编辑的原生 .rp。" width="100%">
</picture>

[![npm](https://img.shields.io/npm/v/return_rp.svg)](https://www.npmjs.com/package/return_rp)
[![Release](https://img.shields.io/github/v/release/karlmoriaty/AxureRP-return-rp.svg)](https://github.com/karlmoriaty/AxureRP-return-rp/releases)
[![MIT](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/karlmoriaty/AxureRP-return-rp/blob/main/LICENSE)

**Axure RP 9 / RP 11 · AI 原生画布 · CLI 与 MCP**

> **浏览器打开就能用 —— 无需安装，文件不上传：**
> [在线工作台](https://karlmoriaty.github.io/AxureRP-return-rp/try/)（把任意 `.rp` 拖进来）·
> [Typewolf 可交互原型](https://karlmoriaty.github.io/AxureRP-return-rp/try/typewolf/start.html)（12 页）·
> [Claude 结构预览](https://karlmoriaty.github.io/AxureRP-return-rp/try/claude-preview.html)（8 页）·
> [观看 66 秒宣传片](https://karlmoriaty.github.io/AxureRP-return-rp/try/film.html)

[![观看 return_rp 宣传片](assets/promo/return_rp-film-poster.jpg)](https://karlmoriaty.github.io/AxureRP-return-rp/try/film.html)

---

## 一句话，说清楚它是什么

> **AI 负责起稿，你负责定稿，Axure 负责收尾。**
> 页面、组件、变量与交互都写进一份可版本管理的 RP/1 源码，再编译成原生工程。

| 你给它 | 它交给你 |
|---|---|
| 一张截图、一段需求、一份 PRD，或一份 RP/1 源码 | 原生 `.rp`、浏览器预览、HTML / CSS / JS 导出，以及结构检查与验收报告 |

## 它和「又一个 UI 生成器」的区别

| | 多数截图转代码工具 | **return_rp** |
|---|---|---|
| **产物** | HTML、图片，或不可再编辑的稿子 | 原生 `.rp`，另有 HTML / CSS / JS 导出 |
| **设计源** | 一次性输出，难以 diff | 可版本管理、可按图层改的 RP/1 文本源码 |
| **Agent 协作** | 常常整页重生成 | 按图层、语义和作用域查询与修改 |
| **Axure 版本** | 通常只支持一个版本 | RP 9 / RP 11 双向对齐 |
| **验证** | 看一眼截图 | 结构检查 + 浏览器交互 + Axure 保存重开与预览 |

## 一条流水线

```mermaid
flowchart TD
  A["截图 / 需求 / PRD"] --> B["RP/1 设计源码"]
  B --> C["Studio 画布"]
  C --> D["原生 .rp"]
  C --> E["浏览器预览"]
  D --> F["在 Axure 里继续改"]
  E --> G["HTML / CSS / JS 导出"]
```

1. **把意图写成源码。** 截图走临摹管线；需求与 PRD 直接写成 RP/1。
2. **在画布上精修。** Agent 出第一版草稿，你来选、改文字、调布局。
3. **交付前先验证。** 结构、浏览器行为、Axure 保存重开，三层分开查。
4. **带进 Axure。** 生成原生工程，或导出浏览器可直接跑的构建物。

## 安装

```sh
git clone https://github.com/karlmoriaty/AxureRP-return-rp.git
cd AxureRP-return-rp
python3 -m venv .venv && source .venv/bin/activate
python -m pip install -r requirements.txt
npm ci
```

不克隆仓库，只用 CLI 或 MCP：

```sh
npx -y -p return_rp return_rp --help
npx -y -p return_rp return_rp-mcp
```

原生生成需要本机 Axure，以及你自己保存的单页空白工程。Windows、压缩包安装与模板变量见[安装](installation.md)。

## 界面实拍

![Studio 画布](assets/readme/studio-canvas-real.png)
![在 Axure RP 9 中打开的原生 .rp](assets/readme/axure-rp9-editor.png)

*Studio 画布——AI 起草，你来精修 · 在 Axure RP 9 中打开的原生 `.rp`——每个元件都还能改*

## 文档

| 页面 | 内容 |
|---|---|
| [安装](installation.md) | 依赖要求、源码与压缩包安装、空白模板 |
| [工作流](workflow.md) | 四步流水线，以及每个产物能证明什么 |
| [Studio](studio.md) | 画布、图层、创作与验证流程 |
| [RP/1 语言](rp1-reference.md) | 文件头、页面、基元、运行时取值、数据 |
| [MCP 工具](mcp-tools.md) | 客户端配置、生成、同步、截图临摹、GUI 往返 |
| [验证](verification.md) | 结构、浏览器与原生往返三层证据 |
| [版本对齐](version-parity.md) | RP 9 / RP 11 能力矩阵与已登记的差异 |
| [常见问题排查](troubleshooting.md) | 粘贴、保存、预览与 MCP 的症状 |

更细的参考在仓库里：
[RP/1 手册](https://github.com/karlmoriaty/AxureRP-return-rp/blob/main/references/rp-language.md) ·
[能力与边界](https://github.com/karlmoriaty/AxureRP-return-rp/blob/main/references/capabilities.md) ·
[排查手册](https://github.com/karlmoriaty/AxureRP-return-rp/blob/main/references/troubleshooting.md)

## 常见问题

**需要装 Axure 吗？** 只有原生生成、保存重开和自动预览需要。Studio、浏览器预览、PRD 导出和分享 HTML 只要有 Node.js 和 Python 依赖。

**能生成真正的 `.rp` 吗？** 能。原生生成写出 RP 9 或 RP 11 工程，每个元件都能在 Axure 里继续改。

**支持 RP 9 吗？** 支持。两个版本共用同一套 CLI、MCP 和 Studio；已登记的差异会显式报错，不会被静默丢掉。

**它替代 Axure 吗？** 不替代。它产出草稿并把草稿变回原生工程，剩下的设计在 Axure 里完成。

**设计数据存在哪？** 全在本机。CLI、MCP 和 Studio 都在本机运行，不上传到任何托管服务。

## 项目

- [README](https://github.com/karlmoriaty/AxureRP-return-rp#readme)
- [中文 README](https://github.com/karlmoriaty/AxureRP-return-rp/blob/main/README.zh-CN.md)
- [更新日志](https://github.com/karlmoriaty/AxureRP-return-rp/blob/main/CHANGELOG.md)
- [贡献指南](https://github.com/karlmoriaty/AxureRP-return-rp/blob/main/CONTRIBUTING.md)
- [发布版本](https://github.com/karlmoriaty/AxureRP-return-rp/releases)
- [npm 包](https://www.npmjs.com/package/return_rp)

---

<p align="center">
  <img src="assets/karlmoriaty-logo-128.png" alt="karlmoriaty" width="64" height="64"><br>
  <sub>MIT 许可 · 由 <a href="https://github.com/karlmoriaty">karlmoriaty</a> 独立开发与维护 · 3070687583@qq.com · 与 Axure 官方无关</sub>
</p>

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": "https://karlmoriaty.github.io/AxureRP-return-rp/zh/#software",
      "name": "return_rp",
      "alternateName": "AxureRP-return-rp",
      "description": "把截图、需求、PRD 或 RP/1 源码编译成 Axure RP 9 / RP 11 原生可编辑 .rp 文件的工具链，中间保留一份可版本管理的文本源码。",
      "applicationCategory": "DeveloperApplication",
      "applicationSubCategory": "原型工具与设计转原型工具链",
      "operatingSystem": "Windows, macOS, Linux",
      "softwareVersion": "1.5.0",
      "url": "https://karlmoriaty.github.io/AxureRP-return-rp/zh/",
      "downloadUrl": "https://www.npmjs.com/package/return_rp",
      "codeRepository": "https://github.com/karlmoriaty/AxureRP-return-rp",
      "license": "https://opensource.org/licenses/MIT",
      "programmingLanguage": ["TypeScript", "Python"],
      "isAccessibleForFree": true,
      "inLanguage": "zh-CN",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "CNY"
      },
      "featureList": [
        "把 RP/1 文本源码编译成 Axure RP 9 / RP 11 原生 .rp 工程",
        "把截图临摹成可继续编辑的原生元件",
        "导入 Figma 节点 JSON 与 Axure HTML 导出为可编辑原型",
        "91 个 MCP 工具（其中 28 个 studio_*）按图层精确修改",
        "导出 Markdown PRD 与单文件离线分享 HTML",
        "结构检查、浏览器交互与 Axure 保存重开三层验证",
        "全程本机运行，不上传设计数据"
      ]
    },
    {
      "@type": "FAQPage",
      "@id": "https://karlmoriaty.github.io/AxureRP-return-rp/zh/#faq",
      "inLanguage": "zh-CN",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "return_rp 能生成真正的 .rp 文件吗？",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "能。原生生成会写出 Axure RP 9 或 RP 11 工程，每个元件之后都能在 Axure 里继续编辑。"
          }
        },
        {
          "@type": "Question",
          "name": "用 return_rp 必须安装 Axure 吗？",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "只有原生生成、保存重开和自动预览需要 Axure。Studio、浏览器预览、PRD 导出和单文件分享导出只需 Node.js 18+ 与 Python 依赖。"
          }
        },
        {
          "@type": "Question",
          "name": "return_rp 支持 Axure RP 9 吗？",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "支持。RP 9 与 RP 11 共用同一套 CLI、MCP 服务器和 Studio，已登记的差异会显式报错，不会被静默丢弃。"
          }
        },
        {
          "@type": "Question",
          "name": "return_rp 和截图转代码工具有什么区别？",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "产物是原生 .rp 工程而不是 HTML；设计意图保存在可 diff 的 RP/1 文本里，可以按图层修改，而不是整页重生成。"
          }
        },
        {
          "@type": "Question",
          "name": "return_rp 会替代 Axure 吗？",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "不会。它负责出草稿并把草稿变回原生 Axure 工程，剩余的设计工作仍在 Axure 里完成。"
          }
        },
        {
          "@type": "Question",
          "name": "我的设计数据存在哪里？",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "在本机。CLI、MCP 服务器与 Studio 都运行在你自己的机器上，不会上传到托管服务。"
          }
        }
      ]
    }
  ]
}
</script>
