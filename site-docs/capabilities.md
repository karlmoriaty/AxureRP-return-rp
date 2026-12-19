# More capabilities

The front page stays on one job: **a screenshot or a brief in, an editable native `.rp` out**.
Everything else in the toolbox lives here.

New here? Try the [online workbench](https://karlmoriaty.github.io/AxureRP-return-rp/try/) first —
drag in a `.rp` to inspect it locally, or click through the two finished cases.

## Axure RP 9 / RP 11 parity

Both versions share the same CLI, MCP tools and Studio. Anything one version can do will not end
as `unsupported` on the other; registered gaps either warn at runtime or fail with an explicit
diagnostic before writing. Nothing is silently dropped.

- Default target is RP 11; use `target=9` in the RP/1 header or `AXURE_TARGET_VERSION=9` for RP 9.
- Capability matrix and registered boundaries: [Version parity](version-parity.md)
- Full limits: [Capabilities reference](https://github.com/karlmoriaty/AxureRP-return-rp/blob/main/references/capabilities.md)

## Inputs beyond screenshots

| Input | Entry point | Reference |
| :--- | :--- | :--- |
| Screenshot | `generate_from_image`, `scripts/trace.mjs` | [Workflow](workflow.md) |
| Brief / PRD / RP/1 by hand | `generate_prototype`, `revise_prototype` | [RP/1 language](rp1-reference.md) |
| Figma node JSON | `generate_from_figma`, `scripts/trace.mjs figma` | [Figma workflow](https://github.com/karlmoriaty/AxureRP-return-rp/blob/main/references/figma-workflow.md) |
| Axure HTML export folder | `generate_from_axure_html` | [MCP tools](mcp-tools.md) |

## Deliverables beyond `.rp`

| Deliverable | Command | What it gives you |
| :--- | :--- | :--- |
| Markdown PRD | `node scripts/prd-export.mjs <file.rp>` | Pages, widget inventory, interactions and global variables as a document; add `--with-notes` to include annotations |
| Single-file share page | `node scripts/share-export.mjs <file.rp> -o out.html` | One self-contained HTML page with inline styles, scripts and data; host it on any static space |
| Code export | Studio / MCP export tools | Standalone HTML / CSS / JS for review or embedding |

Both exports are read-only with respect to the source `.rp`.

## Studio, CLI and MCP

- **Studio canvas** — a shared design document for people and agents: query by layer, edit text and
  layout directly, run interaction scenarios, inspect real screenshots.
  [Studio](studio.md) · [Design workflow](https://github.com/karlmoriaty/AxureRP-return-rp/blob/main/docs/studio-design-workflow.md) ·
  [AI authoring](https://github.com/karlmoriaty/AxureRP-return-rp/blob/main/docs/studio-ai-authoring.md)
- **CLI** — `return_rp` (or `npx -y -p return_rp return_rp --help`).
- **MCP server** — 90+ tools, 28 of them `studio_*`, so an agent can target a specific widget
  instead of regenerating a whole page. [MCP tools](mcp-tools.md)
- **Agent Skills** — `SKILL.md` and per-IDE rule files for Claude, ChatGPT, DeepSeek, Cursor,
  Windsurf, Cline and Copilot.

## Verification layers

| Layer | What it proves | Reference |
| :--- | :--- | :--- |
| Structure | Zero unparseable records, dangling references and structural problems | [Verification](verification.md) |
| Browser | Real clicks, navigation, state changes and assertions | [Acceptance layers](https://github.com/karlmoriaty/AxureRP-return-rp/blob/main/docs/studio-acceptance.md) |
| Axure | Save/reopen and preview roundtrips in the native host | [Native roundtrip](https://github.com/karlmoriaty/AxureRP-return-rp/blob/main/docs/studio-native-roundtrip.md) |

## Local first

Everything runs on your machine. Design data is never uploaded; the online workbench parses
files entirely in the browser. MIT licensed.

Trouble with paste, save, preview or MCP? See [Troubleshooting](troubleshooting.md) and the
[full troubleshooting reference](https://github.com/karlmoriaty/AxureRP-return-rp/blob/main/references/troubleshooting.md).
