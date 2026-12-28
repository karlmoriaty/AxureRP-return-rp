# return_rp

**Give AI a canvas. Bring the design back to Axure.**

Turn a screenshot, a brief or RP/1 source into a native `.rp` you can keep editing, not another
prototype screenshot.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/readme-editorial-dark.svg">
  <img src="assets/readme/readme-editorial-light.svg" alt="return_rp — AI drafts. Axure finishes. Turn a screenshot, brief, or RP/1 source into a native, editable Axure .rp." width="100%">
</picture>

[![Release](https://img.shields.io/github/v/release/karlmoriaty/AxureRP-return-rp.svg)](https://github.com/karlmoriaty/AxureRP-return-rp/releases)
[![MIT](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/karlmoriaty/AxureRP-return-rp/blob/main/LICENSE)

**Axure RP 9 / RP 11 · AI-native canvas · CLI and MCP**

> **Try it in your browser — no install, nothing uploaded:**
> [Online workbench](https://karlmoriaty.github.io/AxureRP-return-rp/try/) (drag in any `.rp`) ·
> [Typewolf live prototype](https://karlmoriaty.github.io/AxureRP-return-rp/try/typewolf/start.html) (12 pages) ·
> [Claude interactive prototype](https://karlmoriaty.github.io/AxureRP-return-rp/try/claude/) (8 pages) ·
> [Watch the 66-second film](https://karlmoriaty.github.io/AxureRP-return-rp/try/film.html)

[![Watch the return_rp film](assets/promo/return_rp-film-poster.jpg)](https://karlmoriaty.github.io/AxureRP-return-rp/try/film.html)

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

![Studio canvas](assets/readme/studio-canvas-real.png)
![Native .rp in Axure RP 9](assets/readme/axure-rp9-editor.png)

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

## Source

This project is a derivative work based on LilZeeCN/zee-rp (https://github.com/LilZeeCN/zee-rp, commit b3a67093). The core native `.rp` engine, the RP9 description language, and the Studio canvas foundation originate from zee-rp; all other extensions and maintenance are by karlmoriaty.

---

<p align="center">
  <img src="assets/karlmoriaty-logo-128.png" alt="karlmoriaty" width="64" height="64"><br>
  <sub>MIT licensed · Built and maintained by <a href="https://github.com/karlmoriaty">karlmoriaty</a> · 3070687583@qq.com · Unaffiliated with Axure</sub>
</p>

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": "https://karlmoriaty.github.io/AxureRP-return-rp/#software",
      "name": "return_rp",
      "alternateName": "AxureRP-return-rp",
      "description": "Turns a screenshot, a brief, a PRD or RP/1 source into a native, editable Axure RP 9 / RP 11 .rp file, with a versionable text source in between.",
      "applicationCategory": "DeveloperApplication",
      "applicationSubCategory": "Prototyping and design-to-prototype toolchain",
      "operatingSystem": "Windows, macOS, Linux",
      "softwareVersion": "1.5.0",
      "url": "https://karlmoriaty.github.io/AxureRP-return-rp/",
      "codeRepository": "https://github.com/karlmoriaty/AxureRP-return-rp",
      "license": "https://opensource.org/licenses/MIT",
      "programmingLanguage": ["TypeScript", "Python"],
      "isAccessibleForFree": true,
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD"
      },
      "featureList": [
        "Compile RP/1 text source into a native Axure RP 9 / RP 11 .rp project",
        "Trace a screenshot into editable native Axure widgets",
        "Import Figma node JSON and Axure HTML exports into editable prototypes",
        "Edit by layer through 91 MCP tools, 28 of them studio_*",
        "Export a Markdown PRD and a single self-contained share HTML",
        "Verify with structure checks, browser interactions and Axure save/reopen",
        "Run fully locally without uploading design data"
      ]
    },
    {
      "@type": "FAQPage",
      "@id": "https://karlmoriaty.github.io/AxureRP-return-rp/#faq",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "Can return_rp generate a real .rp file?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes. Native generation writes an Axure RP 9 or RP 11 project, and every widget remains editable in Axure afterwards."
          }
        },
        {
          "@type": "Question",
          "name": "Do I need Axure installed to use return_rp?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Only for native generation, save and reopen, and automatic preview. Studio, browser previews, PRD export and share HTML need Node.js 18+ and the Python dependencies."
          }
        },
        {
          "@type": "Question",
          "name": "Does return_rp support Axure RP 9 as well as RP 11?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes. Both versions share the same CLI, MCP server and Studio. Registered gaps fail with explicit diagnostics instead of being silently dropped."
          }
        },
        {
          "@type": "Question",
          "name": "How is return_rp different from screenshot-to-code tools?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "The output is a native .rp project, not HTML, and the design intent is kept as RP/1 text that can be diffed and revised by layer instead of regenerating the whole page."
          }
        },
        {
          "@type": "Question",
          "name": "Does return_rp replace Axure?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "No. It produces a draft and brings it back into Axure as a native project; the remaining design work happens in Axure."
          }
        },
        {
          "@type": "Question",
          "name": "Where is my design data stored?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Locally. The CLI, MCP server and Studio run on your machine and nothing is uploaded to a hosted service."
          }
        }
      ]
    }
  ]
}
</script>

