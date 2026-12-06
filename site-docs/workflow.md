# Workflow

One pipeline, from idea to Axure.

```mermaid
flowchart TD
  A["Screenshot / brief / PRD"] --> B["RP/1 design source"]
  B --> C["Studio canvas"]
  C --> D["Native .rp"]
  C --> E["Browser preview"]
  D --> F["Keep editing in Axure"]
  E --> G["HTML / CSS / JS export"]
```

## 1. Write intent as source

Screenshots go through the tracing pipeline; briefs and PRDs become RP/1 directly. Pages,
components, variables and interactions stay in one text file you can version, diff and revise by
layer.

## 2. Refine on the canvas

Your agent builds the first draft. You select, edit text and adjust layouts; hand a local area
back to the agent to explore another direction. The canvas keeps a shared design document with
transactions and undo history.

## 3. Verify before delivery

Three checks run separately, because they prove different things: structure audit, browser
interaction assertions, and Axure save/reopen plus native preview. See [Verification](verification.md).

## 4. Bring it into Axure

Compile a native `.rp`, or export a browser-runnable build, then keep iterating in either place.

## What stays with you

| Continue in | What stays |
|---|---|
| **Studio** | A shared design document, transactions and undo history |
| **Axure** | Native objects and supported interactions to keep editing |
| **The browser** | Runnable previews plus standalone HTML / CSS / JS export |

## Deliverables

| Deliverable | Details |
|---|---|
| Native `.rp` | Targets RP 11 by default; use `target=9` or `AXURE_TARGET_VERSION=9` for RP 9 |
| Browser preview | Real interaction scenarios with clicks, navigation and state changes |
| Code export | Standalone HTML / CSS / JS for review or embedding |
| Structure and acceptance reports | Zero-error checks, browser assertions and Axure roundtrips recorded separately |

Pages, variables, dynamic panels and navigation ship together, alongside source, previews and
verification reports.

## Related

- [RP/1 reference](rp1-reference.md)
- [MCP tools](mcp-tools.md)
- [Version parity](version-parity.md)

