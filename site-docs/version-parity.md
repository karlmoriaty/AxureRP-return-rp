# Version parity

Since 1.2.0 the contract is **bidirectional parity**: anything one version can do must not be
`unsupported` on the other.

| Status on the other side | Meaning |
|---|---|
| `supported` | Same capability, native structure exists |
| `partial` | Structure is written, a named sub-capability is skipped with a runtime warning |
| `explicit-diagnostic` | No native model exists; the write fails before touching the file, never silently dropping parameters |
| `gui-only` | Needs the Axure GUI |
| `not-applicable` | That version has no such native model |

Every non-`supported` entry is registered in `DOCUMENTED_GAPS`, and the matrix plus the
diagnostic strings are asserted by tests.

Default target is **RP 11**. Use `target=9` in the source or `AXURE_TARGET_VERSION=9` for RP 9.
Both versions share the same CLI and MCP tools.

## Capability matrix

| Capability | RP 9 | RP 11 |
|---|---|---|
| RP/1 native compilation | supported | supported |
| Scene writing into native pages | supported | supported |
| Blank template detection and trimming | supported | supported |
| Native dynamic panel cloning | supported | supported |
| Panel state content assembly | supported | supported |
| Panel registry chain repair | supported | not applicable |
| Native form widget cloning | supported | supported |
| Native form state styles | supported | supported |
| Native repeaters | supported | supported |
| Adaptive views | supported | supported |
| Core interactions and actions | supported | supported |
| Repeater data operations | supported | supported |
| Zoom and anchor on show/toggle | explicit diagnostic | supported |
| Toggle enabled state | explicit diagnostic | supported |
| Apply style action | explicit diagnostic | supported |
| RP 11-only events | explicit diagnostic | supported |
| RP 11-only expression functions | explicit diagnostic | supported |
| Clear other sorts | supported | supported |
| Filter combo type | partial | supported |
| Delete repeater row by index | partial | supported |
| Studio local RP/1 authoring | supported | supported |
| Automatic Axure preview | supported | supported |
| Offline image to native generation | supported | supported |
| CLI / MCP entry points | supported | supported |
| Version-specific key lint | supported | supported |

## Registered gaps

| Gap | Status | Reason |
|---|---|---|
| Panel registry chain repair on RP 11 | not applicable | RP 11 has no `DynamicPanelInfo` / `PanelDiagramInfo` |
| Zoom anchors, toggle enabled, apply style, RP 11 events and functions on RP 9 | explicit diagnostic | RP 9 has no corresponding native structure or runtime model |
| Filter combo type on RP 9 | partial | No `FilterComboType` key; single conditions are applied in order, equivalent to AND |
| Delete repeater row by index on RP 9 | partial | Rewritten as a `TargetItem.index` rule; runtime behavior not measured in an RP 9 preview |

## Verify parity locally

```sh
node test/version-parity-check.mjs
node test/parity-check.mjs
node test/native-repeater-versions-check.mjs
node test/native-form-style-versions-check.mjs
node test/repeater-action-parity-check.mjs
node test/image-generate-versions-check.mjs
```

Some checks need a local Axure install and Python Pillow; they report SKIP when dependencies are
missing rather than failing.

The machine-readable matrix lives in `scripts/version-capabilities.mjs`. Adding a version branch
without registering it fails `npm test`.

## Related

- [Capabilities and limits](https://github.com/karlmoriaty/AxureRP-return-rp/blob/main/references/capabilities.md)
- [Full parity document](https://github.com/karlmoriaty/AxureRP-return-rp/blob/main/docs/version-parity.md)
- [Workflow](workflow.md)

