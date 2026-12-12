# Screenshot to Axure, measured: what the pipeline actually produces

> I ran the whole "screenshot → editable Axure prototype" chain on a self-made 960×620 dashboard screenshot and recorded every output. The result is uncomfortable in a useful way: **98.89% pixel similarity, but zero editable text widgets out of 57**. This page explains that number and the route that does produce editable output.

## Three conclusions first

1. A screenshot gives you a skeleton, not an editable deliverable. Layout, cards, dividers and media regions become separate widgets; text usually does not survive.
2. "Generate HTML" and "generate `.rp`" are different products. Only the second one comes back into Axure as an engineering file.
3. A screenshot is one entry point, not the main one. For "AI drafts, you decide, Axure finishes", author RP/1 source directly, or import from Figma / an Axure HTML export.

## Setup

```sh
git clone https://github.com/karlmoriaty/AxureRP-return-rp.git
cd AxureRP-return-rp
python3 -m venv .venv && source .venv/bin/activate
python -m pip install -r requirements.txt
npm ci
```

Node 18+ and Python 3.10+ are required. Native `.rp` generation additionally needs a local Axure install and a single-page blank project you saved yourself, pointed to by `AXURE_BLANK_TEMPLATE_RP9` / `AXURE_BLANK_TEMPLATE_RP11`. Recognition alone needs no Axure.

## Step 1: trace the screenshot

```sh
node scripts/trace.mjs draft examples/screenshot/source.png \
  -o outputs/screenshot --scale 1 --axvg outputs/screenshot/page.axvg.json
```

`--scale` is the physical-to-logical pixel ratio; pass `2` for Retina captures. The run writes a layered spec (`draft.spec.json`), a thin-sheet render, an onion overlay, a side-by-side diff and a clipboard payload (`page.axvg.json`).

## Step 2: read the numbers honestly

Measured on Windows with Python 3.14:

| Metric | Value |
|---|---|
| Logical size | 960 × 620 |
| Child widgets | **57** |
| Vector / text layers | 34 |
| Embedded images | 21 (26.6 KB of base64) |
| Overall MAE | 2.84 / 255 |
| Pixel similarity | **98.89%** |
| Missing ink regions | **26** |
| Encoding hazards | 0 |
| Draft synthesis | 778.8 ms (1047.1 ms total) |

Compiling to clipboard JSON reports `widgets=60 frames=1`. The two counts differ on purpose: 57 children in the spec, 60 widgets after expansion including containers and background layers.

98.89% is `100 × (1 − MAE/255)` between the thin-sheet render and the source image. It is **not** OCR accuracy and **not** a per-pixel equality rate. The same report carries `ink_mae_per_255 = 42.94` and `missing_ink_regions_count = 26`: large backgrounds and cards line up well, while 26 places that should contain text or thin rules are empty.

`ocr-raw.json` held a single empty record. The reason is structural: OCR runs through Apple Vision on macOS, and other platforms fall back to geometry-only layering. On Windows, none of the 57 widgets carried editable text.

The lesson: overall similarity is for your eyes; missing ink regions are for acceptance. A prototype that looks 99% right can still be uneditable in Axure.

## Step 3: land it in Axure

The draft is a clipboard payload, not a `.rp`. RP 9:

```sh
python3 tools/rp9_place.py /absolute/path/to/new-working-project.rp \
  --axvg outputs/screenshot/page.axvg.json
```

Use a new working project: the tool clears the current page before pasting. RP 11 writes to the clipboard, then you paste and save inside Axure:

```sh
node scripts/axvg.mjs paste outputs/screenshot/page.axvg.json --version 11
```

## Step 4: the route that stays editable

Pixel recovery is reverse engineering: there is no semantics in a flat image. A source-first route keeps semantics from the start. RP/1 looks like this:

```text
rp/1 target=9 name="Next encounter" domain=mobile theme=mobile-hifi

page #home name="Discover" device=iphone-17-pro
  phone-shell #shell title="Meet your feathered neighbors." gap=16
    card #bird [fillxhug] title="Kingfisher" body="A flash of blue." actionText="Record" goto="notes"
```

Figma node JSON and Axure HTML exports are the other two forward entry points; both produce a native `.rp` whose text is real text.

## Step 5: verify in layers

```sh
node scripts/rp-read.mjs your.rp        # zero unparseable records, dangling refs and problems
node scripts/version-lint.mjs your.rp   # version-specific keys the target version cannot carry
```

Then open, save and reopen in Axure and click through the interactions. Structure checks and native roundtrips prove different things, which is why they are reported separately.

## Stated limits

- Recognition is heuristic; treat the draft as a draft.
- A widget being independently movable does not mean its artwork was vectorized.
- A static screenshot carries no business logic.
- Gradients and complex icons ship as embedded bitmaps; fonts and previews depend on the host.
- RP 9 lacks zoom anchors, toggle-enabled state and apply-style actions; those fail with explicit diagnostics rather than being silently dropped.
- Without Axure there is no native roundtrip — offline work stops at structure and browser-level evidence.

## Project

- GitHub: https://github.com/karlmoriaty/AxureRP-return-rp
- Docs (EN / 中文): https://karlmoriaty.github.io/AxureRP-return-rp/
- npm: `return_rp@1.5.0`
- Gitee mirror: https://gitee.com/karlmoriaty_3a0f/AxureRP-return-rp
- MCP registry: `io.github.karlmoriaty/return_rp`

MIT licensed, runs locally, uploads no design data. Unaffiliated with Axure.
