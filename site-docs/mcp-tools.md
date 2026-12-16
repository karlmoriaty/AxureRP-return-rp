# MCP tools

The MCP server exposes the same pipeline as the CLI, as JSON-RPC tools.

## Connect your client

```json
{
  "mcpServers": {
    "return_rp": {
      "command": "node",
      "args": ["/absolute/path/AxureRP-return-rp/bin/mcp.mjs"],
      "env": {
        "PATH": "/absolute/path/AxureRP-return-rp/.venv/bin:/usr/local/bin:/usr/bin:/bin",
        "AXURE_BLANK_TEMPLATE_RP9": "/absolute/path/my-rp9-blank.rp",
        "AXURE_BLANK_TEMPLATE_RP11": "/absolute/path/my-rp11-blank.rp"
      }
    }
  }
}
```

`PATH` must include the Python interpreter with the installed dependencies. Use an absolute Node
path in `command` if needed. Reconnect the client after upgrading — tool schemas are read at
connection time.

## Start a session

| Tool | Purpose |
|---|---|
| `studio_describe({ "topic": "workflow" })` | Read the built-in workflow guide and tool scope |
| `studio_open_project({ "projectDir": "/abs/path/proj" })` | Open a project and return a canvas `url` |
| `generate_prototype` | Compile RP/1 source into a native `.rp` |
| `revise_prototype` | Apply a revision to an existing prototype |

## generate_prototype

Pass either `spec` (inline object, JSON text, or file path) or `source` (absolute `.rp1` path).

| Parameter | Default | Meaning |
|---|---|---|
| `output` | required | Absolute or relative path; relative resolves against `AXURE_WRITE_ROOT` or the working directory |
| `template` | from env | Explicit blank `.rp` path, when `AXURE_BLANK_TEMPLATE_*` is not set |
| `overwrite` | `false` | Allow in-place update and clean up old `.build-*` directories |
| `strictAudit` | `false` | Fail when aesthetic audit warnings fire (font size, spacing tokens) |
| `autoHeal` | `false` | Recompile and re-run gates on candidate fixes; rolls back the batch if new errors appear |
| `compact` | `true` | Return source, output, previews, status and report path; `false` expands structure, event coverage and artifact details |
| `async` | `false` | Return a job handle immediately instead of blocking |

Native generation targets **RP 11**; pass `target: 9` in the spec or set
`AXURE_TARGET_VERSION=9` for RP 9.

## Long jobs

```json
{"source": "/abs/source.rp1", "output": "/abs/prototype.rp", "strictAudit": true, "async": true}
```

The call returns `id`, `type` and `status`. Poll with `jobs_get({ "id": ... })` and expect
`queued → running → completed/failed/cancelled`. `jobs_cancel({ "id": ... })` cancels, but files
already written stay on disk. If an input file changes while queued, the job fails with
`E_STALE_JOB_INPUT`. Handles live in the server process and disappear when it stops.

## Keep source and native edits in sync

Every successful generation writes `<output>.baseline.json` with the source fingerprint, the `.rp`
fingerprint, and the `logicalId ↔ record+id` map.

| `sync_prototype` mode | What it does |
|---|---|
| `status` | Reports `clean`, `source_ahead`, `native_ahead`, `diverged`, or `untracked` |
| `lift` | Writes native text, renames, geometry, style, added/removed widgets and simple unconditional `OnClick` back into the source |
| `merge` | Three-way merge and recompile; conflicting same-property edits return `conflict` with `conflicts[]` |

Resolve conflicts with `prefer: "source" | "native"` or per-property
`resolutions: { "<logicalId>:<prop>": "source" | "native" | { "value": ... } }`. Pass
`includeSpec: true` only when you need the full source inlined in the response.

## Screenshot to native

```json
{
  "image": "/abs/screenshot-2x.png",
  "output": "/abs/from-image.rp",
  "scale": 2,
  "page": "Home",
  "replace": ["Old text=New text"],
  "version": 11,
  "preview": "/abs/window.png"
}
```

`generate_from_image` runs OCR (Apple Vision on macOS; other platforms fall back to geometry-only
layering), extracts cards, dividers, icons and media slices into `<output>.assets/`, and writes a
native `.rp` offline plus a `visualDiff` summary. Pass `baseRp` to detect native drift
(`E_NATIVE_DRIFT_PROTECTED`).

## Figma node JSON to native

```json
{
  "figma": "/abs/nodes.json",
  "output": "/abs/from-figma.rp",
  "frame": "ProfileCard",
  "scale": 2,
  "version": 11
}
```

`generate_from_figma` accepts a Figma REST `nodes` / file response or a raw node array, converts it
to an axvg spec (`figma.py`), and writes a native editable `.rp` offline. `frame` picks one frame by
id or name (default: first); `allFrames: true` exports every frame at original coordinates; `scale`
is the design multiplier (pass `0.5` for 2x files). Image fills need a sidecar
(`{"imageRef": "<base64>"}`) — without it those regions become `#E5E5E5` placeholders. Linear and
radial gradient fills are rasterized to PNG bitmaps (corner radius and border baked in) and emitted
as image widgets, counted in `gradients`; other gradient types fall back to their first stop with a
warning. Hidden / vector nodes are skipped; every degradation is listed in the response `note`.
Text elements keep `lineHeight` (px; `lineHeightUnit=AUTO` is omitted and `lineHeightPercent` is
converted to px) and `letterSpacing` (px, may be negative), compiled into native paragraph
`lineSpacing` (pt = px × 0.75, 0 = auto) and inline `characterSpacing`; unparsable values are
ignored with a warning.
Figma prototype links and variants are not converted.

## Axure HTML export to native

```json
{
  "source": "/abs/axure-export/",
  "output": "/abs/from-html.rp",
  "page": "home.html",
  "scale": 2,
  "version": 9
}
```

`generate_from_axure_html` reads an Axure RP "Publish → Generate HTML files" export directory (or a
single page HTML), rebuilds widgets from `sitemap` / `data.js` / `files/`, converts it to an axvg spec
(`axure_html.py`), and writes a native editable `.rp` offline — no Axure or browser needed. `page`
picks one page by URL or name; `allPages: true` exports every page stacked as separate frames
(mutually exclusive with `page`, `E_AXURE_HTML_PAGE_CONFLICT`). `pageName` overrides the output page
name; `scale` multiplies geometry. The export is a static snapshot: each dynamic panel state becomes
its own group (the first stays in place, later states stack vertically; state switching is not
supported), masters are expanded, missing images become `#E5E5E5` placeholders, pages without
`objectPaths` fall back to absolute coordinates, and gradient fills are rasterized to PNG bitmaps
(counted in `gradients`, with the gradient angle not migrated — vertical rasterization is used) —
every degradation is listed in `axureHtml.warnings` and `note`. Text elements keep
`lineHeight`/`lineSpacing` (number or `"Npx"`/`"Npt"`, pt converted at ×4/3; negative or unparsable
values ignored with a warning) and `letterSpacing`/`characterSpacing` (px, may be negative),
compiled into native paragraph `lineSpacing` and inline `characterSpacing`. It requires local `python3` (stdlib only; `E_AXURE_HTML_PYTHON`
otherwise). Only OnClick page jumps (`linkWindow` → goto) are migrated into native page
interactions; every other event, action, external link or unresolved target is skipped, counted in
`axureHtml.interactions_skipped` and reported in `warnings` — nothing is silently dropped. Migrated
links are counted in `axureHtml.interactions`.

## Inspect without generating

`verify`, `locate`, `inspect` and `read_interactions` accept either an active session or
`path: "/abs/file.rp"` for a read-only check that creates no working copies.

`read_interactions` pages by interaction owner (20 per page, shrinking as the page approaches
20 KB); continue with `nextOffset` until `items: []`, `returned: 0`, `nextOffset: null`.

## GUI roundtrip

`gui_roundtrip` saves, closes, reopens and optionally previews the file through the native host
(PowerShell on Windows, Swift on macOS). Pass `preview: true` to trigger Axure's own
Publish → Preview and receive `outputSha256`.

## Failures

A failed call returns `isError: true`, `status: "failed"` and `stage`, and never writes a
half-built file to the requested output path. `diagnostics[]` entries keep `code`, `message`,
`pointer` and add `pageId`, `widgetId` or `sourceId` when the owner is known.

## Related

- [RP/1 reference](rp1-reference.md)
- [Verification](verification.md)
- [Troubleshooting](troubleshooting.md)

