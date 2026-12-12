# Generating a native Axure RP 11 `.rp` offline: what works, and what fails loudly

> The previous article covered what a screenshot can produce. This one covers the other half: generating a native `.rp` from source, on one machine, with the successful output and two real failures shown verbatim.

## Three conclusions

1. Offline generation produces a real `.rp`. This run wrote 44,132 bytes: one page, six widgets, two interactions, three actions, `danglingRefs=0`, `problems=0`. Text lives in editable VectorShape widgets, not images.
2. Two hard dependencies exist. You must supply a blank project saved from your own Axure, and any page containing a dynamic panel additionally needs a sample project from the Axure installation directory as the panel template source.
3. Failure is explicit. When a template is missing, the tool prints the three paths it tried rather than quietly emitting a file for the wrong version.

## Environment

Node 18+ and Python 3.10+, with Pillow available to the Python that `proto.mjs` actually spawns. My first attempt died with:

```
ModuleNotFoundError: No module named 'PIL'
```

because `spawnSync('python3', ...)` resolved to a different interpreter than the virtualenv where dependencies were installed. Putting that virtualenv on `PATH` fixed it. Check this before reinstalling anything.

## Step 1: validate the source

Validation needs no Axure, no fonts, no GUI:

```sh
node scripts/proto.mjs check --spec examples/rp-language/booking.json
```

```json
{
  "ok": true,
  "structural_ok": true,
  "aesthetic_ok": true,
  "warnings": [],
  "target": 9,
  "pages": 3,
  "symbols": 28,
  "semanticHash": "f6a601ac42b4777a81fc7c1d26d6fcab7bac368bf873fcbf2eb5db4d9f7503ff",
  "diagnostics": []
}
```

`semanticHash` is the useful part: identical semantics always hash the same, so you can tell whether a change actually altered structure.

## Step 2: two real failures

Running `generate` on the example failed first with a version problem: the spec targets RP 9, and no RP 9 blank template existed. The error lists the requirement, why the repository cannot ship it, and the three candidate paths it tried.

Switching the spec to `target: 11` and using an existing RP 11 template failed again:

```
Error: ENOENT: no such file or directory, open
'I:\Applications\Axure RP 11.app\...\Training\Quick Win.rp'
    at createPanel (scripts/create-panel-clone.mjs:75:32)
```

That page contains a dynamic panel, and panel templates come from a sample project inside the Axure installation. **Pages without panels generate offline; pages with panels need a local Axure.**

## Step 3: generate a page that does not need panels

Using a counter spec (title, value, button, one global variable) at `target: 11` produced a 44,132-byte `.rp`. `rp-read` reports:

```
记录 8 条（可解析 7）、包 5 个
页面 Counter  guid#52
全局变量 count = "0"
widget 6 个
  txt-title-…      VectorShape  文本："Editable counter"
  txt-value-…      VectorShape  文本："Count: 0"
  btn-increment-…  VectorShape  文本："Add one"
      交互 OnClick → 设置全局变量 count；设置富文本 txt-value
统计 packages=5 pages=1 widgets=6 interactions=2 actions=3
     danglingRefs=0 sentinelSlotsNonZero=0 problems=0
```

Three details matter: text is a VectorShape you can double-click and edit in Axure; the interaction is genuinely written (clicking the button sets a global variable and rewrites rich text using `[[...]]` expressions); and both zero-counts are the tool's own hard gate, not a visual impression.

## Step 4: version-specific key lint

```sh
node scripts/version-lint.mjs ./out/counter11.rp
```

```
目标版本 Axure RP 11  扫描 108 个对象
  ✅ 无版本专属键违规
  ℹ️ 1 处样式属性码跨版本同槽改名：0x6b
     RP 9「ANCHOR_VERTICAL」/ RP 11「PIN_VERTICAL」（按数值判定，不算违规）
```

This step exists because the three zeros check structural integrity, not version fit: an RP 11-only key inside an RP 9 file leaves the structure perfectly valid and still fails on open. The `0x6b` note also explains a trap — the same property code is named `ANCHOR_VERTICAL` in RP 9 and `PIN_VERTICAL` in RP 11, so name-based comparison produces false positives. Comparison has to be numeric.

## Where RP 9 and RP 11 diverge

Both versions share one CLI, MCP server and Studio. Registered gaps fail with an explicit diagnostic instead of being dropped: RP 9 has no structure for zoom anchors, toggle-enabled state or apply-style actions; RP 11 has no panel registration chain model; RP 9 filter combo types and delete-repeater-row-by-index are rewritten as equivalent rules and marked partial.

## Verification checklist

```sh
node scripts/rp-read.mjs out.rp        # unparseable records, dangling refs, problems
node scripts/version-lint.mjs out.rp   # version-specific keys
return_rp gui-roundtrip out.rp --preview true   # open, save, close, reopen, preview
```

The fourth command requires a local Axure. Structure checks prove the file is well-formed; an Axure roundtrip proves Axure accepts it. Those are different claims, which is why this project reports them separately.

## Stated limits

1. You supply the blank template; the repository does not ship Axure `.rp` files for licensing reasons.
2. Dynamic panels depend on the sample project inside the Axure installation.
3. This article contains no Axure GUI roundtrip. The machine used for these runs has no Axure, so every claim here stops at the offline structure and version layers.

---

Repository: <https://github.com/karlmoriaty/AxureRP-return-rp> · Docs: <https://karlmoriaty.github.io/AxureRP-return-rp/> · Gitee mirror: <https://gitee.com/karlmoriaty_3a0f/AxureRP-return-rp>
