# Studio

Studio is the canvas both people and agents edit.

- **AI drafts.** Author through RP/1 or commands; query layers and make targeted changes.
- **You refine.** Double-click text, Shift-drag a marquee, hold Option / Alt to measure, undo and
  redo.
- **Verify together.** Inspect real screenshots and exercise interactions before delivery.

## What the canvas gives you

| Area | What it does |
|---|---|
| Layer tree | Select, rename and inspect widgets, including hotzones that are invisible on the artboard |
| Artboard | Direct manipulation with transaction and undo history |
| Property panel | Text, geometry, style and layout values for the current selection |

A transparent, borderless, background-free interaction box does not block the content beneath it
while designing; the hotzone stays selectable from the layer tree and still receives clicks in
preview. A real drag must exceed 4 CSS px, and that threshold does not change with canvas zoom.

## Authoring paths

- **RP/1 source** — the versionable text form that compiles to a native project. See
  [RP/1 language](rp1-reference.md).
- **Agent commands** — `studio_describe`, `studio_open_project`, `generate_prototype`,
  `revise_prototype`, and layer-level edits such as `edit_text`, `rename_widget`,
  `set_widget_geometry` and `set_widget_style`. See [MCP tools](mcp-tools.md).
- **Local RP/1 authoring in Studio** — same validation as the compiler, so a fragment written on
  the canvas is checked with the same rules as a full source file.

## Deliverables

| Continue in | What stays with you |
|---|---|
| **Studio** | A shared design document, transactions and undo history |
| **Axure** | Native objects and supported interactions to keep editing |
| **The browser** | Runnable previews plus standalone HTML / CSS / JS export |

## Verification

Structure checks, browser assertions and Axure save/reopen run as separate layers. See
[Verification](verification.md) for what each layer proves and what it cannot.

## Full reference

- [Design workflow](https://github.com/karlmoriaty/AxureRP-return-rp/blob/main/docs/studio-design-workflow.md)
- [AI authoring](https://github.com/karlmoriaty/AxureRP-return-rp/blob/main/docs/studio-ai-authoring.md)
- [Acceptance layers](https://github.com/karlmoriaty/AxureRP-return-rp/blob/main/docs/studio-acceptance.md)
- [Code export](https://github.com/karlmoriaty/AxureRP-return-rp/blob/main/docs/studio-code-export.md)
- [Native roundtrip](https://github.com/karlmoriaty/AxureRP-return-rp/blob/main/docs/studio-native-roundtrip.md)
