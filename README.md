<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/readme-editorial-dark.svg">
  <img src="assets/readme/readme-editorial-light.svg" alt="return_rp — AI drafts. Axure finishes. Turn a screenshot or brief into a native, editable Axure .rp." width="100%">
</picture>

<div align="center">

<br>

**Screenshot or brief in. Editable native `.rp` out.**

[![Release](https://img.shields.io/github/v/release/karlmoriaty/AxureRP-return-rp?style=flat-square&label=release&labelColor=202825&color=D5FF70)](https://github.com/karlmoriaty/AxureRP-return-rp/releases) [![Checks](https://img.shields.io/github/actions/workflow/status/karlmoriaty/AxureRP-return-rp/test.yml?branch=main&style=flat-square&label=checks&labelColor=202825&color=637E51)](https://github.com/karlmoriaty/AxureRP-return-rp/actions) [![MIT](https://img.shields.io/badge/MIT-open_source-D5FF70?style=flat-square&labelColor=202825)](LICENSE)

[**Try online**](https://karlmoriaty.github.io/AxureRP-return-rp/try/)　·　[Watch the film](https://karlmoriaty.github.io/AxureRP-return-rp/try/film.html)　·　[Cases](#cases)　·　[Get started](#quickstart)　·　[More capabilities](https://karlmoriaty.github.io/AxureRP-return-rp/capabilities/)　·　[简体中文](README.zh-CN.md)

</div>

<br>

<a id="film"></a>

## Watch the film · 66s

<p align="center">
  <a href="https://karlmoriaty.github.io/AxureRP-return-rp/try/film.html" title="Play the return_rp film">
    <img src="site-docs/assets/promo/return_rp-film-poster.jpg" alt="return_rp film — AI 起草。你定稿。Axure 收尾。" width="100%">
  </a>
</p>

<p align="center"><sub><b>AI drafts. You decide. Axure finishes.</b> — 1080p · 30 fps · original score · <a href="https://karlmoriaty.github.io/AxureRP-return-rp/try/film.html">play with sound</a></sub></p>

<br>

## In one sentence

> **AI drafts. You decide. Axure finishes the job.**
> Turn a screenshot or a brief into an RP/1 text source, then compile it into a **native Axure `.rp`** where every widget stays editable.

<br>

<a id="try"></a>

## Try it in your browser — no install

Everything below runs entirely in your browser; **your files are never uploaded**.

| | What you can do | Open |
| :--- | :--- | :--- |
| **`.rp` inspector** | Drag in any Axure RP 9 / RP 11 `.rp` and see pages, widgets, dynamic panels, interactions, global variables and structure problems | [Online workbench](https://karlmoriaty.github.io/AxureRP-return-rp/try/) |
| **Live case · Typewolf** | Click through a real 12-page native Axure prototype without installing Axure | [Open prototype](https://karlmoriaty.github.io/AxureRP-return-rp/try/typewolf/start.html) |
| **Live case · Claude** | Click through the visual, interactive prototype — 8 pages, data stays in your browser | [Open prototype](https://karlmoriaty.github.io/AxureRP-return-rp/try/claude/) |

<br>

<a id="cases"></a>

## Finished cases

Two complete multi-page prototypes, each authored in RP/1 and compiled to a native `.rp`.

### Case 1 · Claude sign-up & login

**8 pages · 290 widgets · 69 interactions** · `claude.rp1` → `claude.rp`

<p align="center">
  <img src="assets/readme/case-claude-home.png" alt="Claude sign-up and login prototype — home" width="100%">
</p>
<p align="center">
  <img src="assets/readme/case-claude-flow.png" alt="Claude sign-up and login prototype — interaction flow" width="100%">
</p>

[Open the interactive prototype](https://karlmoriaty.github.io/AxureRP-return-rp/try/claude/)　·　[Structure preview exported from `claude.rp`](https://karlmoriaty.github.io/AxureRP-return-rp/try/claude-preview.html)　·　[`claude.rp1`](https://karlmoriaty.github.io/AxureRP-return-rp/try/samples/claude.rp1)　·　[`claude.rp`](https://karlmoriaty.github.io/AxureRP-return-rp/try/samples/claude.rp)

<p><sub><b>Claude</b> is a course prototype styled after claude.com, unaffiliated with Anthropic.</sub></p>

<br>

### Case 2 · Typewolf replica

**12 pages · 561 widgets · 66 interactions** · `typewolf.rp1` → `typewolf.rp`

<p align="center">
  <img src="assets/readme/case-typewolf-axure-home.png" alt="Typewolf replica — opened in Axure RP 9" width="100%">
</p>
<p align="center">
  <img src="assets/readme/case-typewolf-axure-flow.png" alt="Typewolf replica — login flow in Axure RP 9" width="100%">
</p>

[Open the interactive Axure prototype](https://karlmoriaty.github.io/AxureRP-return-rp/try/typewolf/start.html)　·　[`typewolf.rp1`](https://karlmoriaty.github.io/AxureRP-return-rp/try/samples/typewolf.rp1)　·　[`typewolf.rp`](https://karlmoriaty.github.io/AxureRP-return-rp/try/samples/typewolf.rp)

<p><sub><b>Typewolf</b> is a study replica of typewolf.com, unaffiliated with Typewolf.</sub></p>

<br>

<a id="workflow"></a>

## One pipeline

```mermaid
flowchart LR
  A["Screenshot / brief"] --> B["RP/1 source"]
  B --> C["Native .rp"]
  C --> D["Keep editing in Axure"]
```

**RP/1** is the single source of truth: pages, layout, components, variables and interactions live in one text file you can diff, review and revise by layer.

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

[RP/1 reference](references/rp-language.md)　↗　[Agent Skill](SKILL.md)　↗　[Workflow docs](https://karlmoriaty.github.io/AxureRP-return-rp/workflow/)

<br>

<a id="quickstart"></a>

## Get started

Requirements: **Node.js 18+**, **Python 3.10+**, and Axure RP 9 or RP 11 on the machine for native compile, save/reopen and preview.

```sh
git clone https://github.com/karlmoriaty/AxureRP-return-rp.git
cd AxureRP-return-rp
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
npm ci
```

Windows PowerShell:

```powershell
git clone https://github.com/karlmoriaty/AxureRP-return-rp.git
cd AxureRP-return-rp
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
npm ci
```

Or run the CLI / MCP server directly from npm:

```sh
npx -y -p return_rp return_rp --help
npx -y -p return_rp return_rp-mcp
```

Then ask your agent for a prototype, or open the Studio canvas via `studio_open_project`. Windows details, blank templates, MCP client config and the share package live in the [installation guide](https://karlmoriaty.github.io/AxureRP-return-rp/installation/).

<br>

## More capabilities

The front page stays on one job: **screenshot / brief → editable native `.rp`**. Everything else lives on the [capabilities page](https://karlmoriaty.github.io/AxureRP-return-rp/capabilities/):

- **Axure RP 9 / RP 11 parity** — one pipeline for both versions
- **Figma import · Axure HTML export import**
- **PRD export (`prd-export`) · single-file share HTML (`share-export`) · HTML / CSS / JS export**
- **Studio canvas · CLI · 90+ MCP tools** (28 `studio_*`) · Skills for Claude, ChatGPT, DeepSeek and other agents
- **Three verification layers** — structure checks, browser interactions, Axure save/reopen

<br>

## FAQ

<details>
<summary><b>Do I need Axure installed?</b></summary>

Only for native generation, save/reopen and automatic preview. Studio, browser previews, PRD export and share HTML need Node.js and the Python dependencies. Save a single-page blank project yourself and point `AXURE_BLANK_TEMPLATE_RP9` / `AXURE_BLANK_TEMPLATE_RP11` at it.

</details>

<details>
<summary><b>Is the generated prototype a 100% reproduction?</b></summary>

Text, buttons, inputs and layouts become separate native widgets, and supported interactions ship with them. Some effects use embedded raster assets; fonts, previews and rendering depend on the host. Verify in three layers: structure checks, browser behavior, then Axure save/reopen.

</details>

<details>
<summary><b>Which Axure version is generated by default?</b></summary>

RP 11. Use `target=9` in the RP/1 header or `AXURE_TARGET_VERSION=9` for RP 9. Both versions share the same CLI, MCP tools and Studio.

</details>

<br>

## Source

This project is a derivative work based on LilZeeCN/zee-rp (https://github.com/LilZeeCN/zee-rp, commit b3a67093). The core native `.rp` engine, the RP9 description language, and the Studio canvas foundation originate from zee-rp; all other extensions and maintenance are by karlmoriaty.

<br>

---

<div align="center">

[**Feedback & feature requests**](https://github.com/karlmoriaty/AxureRP-return-rp/issues)　·　[Agent Skill](SKILL.md)　·　[Contributing](CONTRIBUTING.md)　·　[Changelog](CHANGELOG.md)　·　[Releases](https://github.com/karlmoriaty/AxureRP-return-rp/releases)　·　[MIT License](LICENSE)

If this project saves you prototype time, a Star, a share with your team, or a real-world Issue is welcome.

<img src="site-docs/assets/karlmoriaty-logo-128.png" alt="karlmoriaty" width="72" height="72">

<sub>Independently built by <a href="https://github.com/karlmoriaty">karlmoriaty</a> · Unaffiliated with Axure · QQ email: 3070687583@qq.com</sub>

</div>
