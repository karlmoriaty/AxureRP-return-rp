# return_rp

**Give AI a canvas. Bring the design back to Axure.**

Turn a screenshot, a brief or RP/1 source into a native `.rp` you can keep editing, not another
prototype screenshot.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/karlmoriaty/AxureRP-return-rp/main/assets/readme/readme-editorial-dark.svg">
  <img src="https://raw.githubusercontent.com/karlmoriaty/AxureRP-return-rp/main/assets/readme/readme-editorial-light.svg" alt="return_rp — AI drafts. Axure finishes. Turn a screenshot, brief, or RP/1 source into a native, editable Axure .rp." width="100%">
</picture>

[![npm](https://img.shields.io/npm/v/return_rp.svg)](https://www.npmjs.com/package/return_rp)
[![Release](https://img.shields.io/github/v/release/karlmoriaty/AxureRP-return-rp.svg)](https://github.com/karlmoriaty/AxureRP-return-rp/releases)
[![MIT](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/karlmoriaty/AxureRP-return-rp/blob/main/LICENSE)

**Axure RP 9 / RP 11 · AI-native canvas · CLI and MCP**

---

## In one sentence

> **AI drafts. You decide. Axure finishes the job.**
> Pages, components, variables and interactions live in a versionable RP/1 source file, then
> compile into a native project.

| You give it | You get back |
|---|---|
| A screenshot, a brief, a PRD, or RP/1 source | A native `.rp`, a browser preview, HTML / CSS / JS export, and structure plus acceptance reports |

## Why it is not another UI generator

| | Most screenshot-to-code tools | **return_rp** |
|---|---|---|
| **Output** | HTML, images or a non-editable mockup | A native `.rp`, plus HTML / CSS / JS export |
| **Design source** | One-shot output that is hard to diff | RP/1 text source you can version and revise by layer |
| **Agent collaboration** | Often regenerates the whole page | Queries and edits by layer, semantics and scope |
| **Axure versions** | Usually one version | Bidirectional RP 9 / RP 11 parity |
| **Verification** | Look at a screenshot | Structure checks + browser interactions + Axure save/reopen and preview |

## One pipeline

```mermaid
flowchart TD
  A["Screenshot / brief / PRD"] --> B["RP/1 design source"]
  B --> C["Studio canvas"]
  C --> D["Native .rp"]
  C --> E["Browser preview"]
  D --> F["Keep editing in Axure"]
  E --> G["HTML / CSS / JS export"]
```

1. **Write intent as source.** Screenshots go through the tracing pipeline; briefs and PRDs
   become RP/1 directly.
2. **Refine on the canvas.** Your agent builds the first draft; you select, edit text and adjust
   layouts.
3. **Verify before delivery.** Structure, browser behavior and Axure save/reopen are checked
   separately.
4. **Bring it into Axure.** Generate a native project, or export a browser-runnable build.

## Install

```sh
git clone https://github.com/karlmoriaty/AxureRP-return-rp.git
cd AxureRP-return-rp
python3 -m venv .venv && source .venv/bin/activate
python -m pip install -r requirements.txt
npm ci
```

CLI or MCP only, without cloning:

```sh
npx -y -p return_rp return_rp --help
npx -y -p return_rp return_rp-mcp
```

Native generation needs local Axure and a blank project you saved yourself. See
[Installation](installation.md) for Windows, archive installs and template variables.

## Screens

![Studio canvas](https://raw.githubusercontent.com/karlmoriaty/AxureRP-return-rp/main/assets/readme/studio-canvas-real.png)
![Native .rp in Axure RP 9](https://raw.githubusercontent.com/karlmoriaty/AxureRP-return-rp/main/assets/readme/axure-rp9-editor.png)

*Studio canvas — AI drafts, you refine · Native `.rp` in Axure RP 9 — every widget still editable*

## Documentation

| Page | Contents |
|---|---|
| [Installation](installation.md) | Requirements, source and archive installs, blank templates |
| [Workflow](workflow.md) | The four-step pipeline and what each artifact proves |
| [Studio](studio.md) | Canvas, layers, authoring and verification workflow |
| [RP/1 language](rp1-reference.md) | Header, pages, primitives, runtime values, data |
| [MCP tools](mcp-tools.md) | Client config, generation, sync, image tracing, GUI roundtrip |
| [Verification](verification.md) | Structure, browser and native roundtrip layers |
| [Version parity](version-parity.md) | RP 9 / RP 11 capability matrix and registered gaps |
| [Troubleshooting](troubleshooting.md) | Paste, save, preview and MCP symptoms |

Deeper references live in the repository:
[RP/1 manual](https://github.com/karlmoriaty/AxureRP-return-rp/blob/main/references/rp-language.md) ·
[capabilities](https://github.com/karlmoriaty/AxureRP-return-rp/blob/main/references/capabilities.md) ·
[troubleshooting reference](https://github.com/karlmoriaty/AxureRP-return-rp/blob/main/references/troubleshooting.md)

## Project

- [README](https://github.com/karlmoriaty/AxureRP-return-rp#readme)
- [Changelog](https://github.com/karlmoriaty/AxureRP-return-rp/blob/main/CHANGELOG.md)
- [Contributing](https://github.com/karlmoriaty/AxureRP-return-rp/blob/main/CONTRIBUTING.md)
- [Releases](https://github.com/karlmoriaty/AxureRP-return-rp/releases)
- [npm package](https://www.npmjs.com/package/return_rp)

---

<p align="center">
  <img src="assets/karlmoriaty-logo-128.png" alt="karlmoriaty" width="64" height="64"><br>
  <sub>MIT licensed · Built and maintained by <a href="https://github.com/karlmoriaty">karlmoriaty</a> · 3070687583@qq.com · Unaffiliated with Axure</sub>
</p>
