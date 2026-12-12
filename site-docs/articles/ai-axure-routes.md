# AI prototyping for Axure: three routes, compared by deliverable

> This is not a "which tool is best" piece. It is a piece about **what you walk away with**, because most people who pick wrong do not discover it until the design has to go back into Axure.

## The three deliverables

| Route | Example | What you end up with |
|---|---|---|
| Hosted SaaS | Modao AI, JsDesign AI | A clickable prototype in a browser, plus a share link |
| AI workspace | Axhub Make | A requirement-to-PRD workflow that can export and import into Axure |
| Local toolchain | return_rp | A native `.rp` project plus a diffable text source |

The difference is not how the output looks. It is whether the output can still be edited in Axure afterwards.

## The numbers, dated

Collected from public APIs on **2026-12-12**:

| Project | Stars | Monthly downloads | License | Last commit |
|---|---|---|---|---|
| `karlmoriaty/AxureRP-return-rp` | 59 | 1,910 (`return_rp`) | MIT | 2026-12-12 |
| `lintendo/Axhub-Make` | 226 | 4,635 (`@axhub/make`) | Apache-2.0 | 2026-10-03 |

Read that table honestly: return_rp is the least mature of the three by a wide margin. Hosted SaaS products have no comparable public repository metrics, so they are described qualitatively.

## Route 1: hosted SaaS

**What it is good at.** Collaboration and commenting are native; the component libraries are mature; nobody installs anything and a stakeholder can open a link.

**Where it stops.** The work lives on someone else's server, exports are rarely a native `.rp`, and getting back into Axure usually means exporting a design and rebuilding there. Axure variables, dynamic panel states and repeaters do not survive the trip.

**Pick it when** the deliverable does not have to be an Axure file and the team values collaboration and sharing.

## Route 2: AI workspace (Axhub Make)

**What it is good at.** It is the most complete workflow of the three: requirement, prototype, annotation, PRD and delivery in one place, with a substantial Chinese-language ecosystem and a large design-spec library. Its public numbers show real usage.

**Where it stops.** The artifact is a prototype inside the platform; entering Axure is an import step, not a project that was always `.rp`. The design source is a platform document, so it cannot be `git diff`-ed or reviewed layer by layer in code.

**Pick it when** a product manager owns the work, wants one continuous workflow, and the deliverable may be a document plus an Axure file.

## Route 3: local toolchain (return_rp)

**What it is good at.** The output is a native `.rp` that opens in Axure RP 9 or RP 11 with every widget still editable. The design intent lives in RP/1, a plain-text source, so revisions are diffable and an agent can edit one layer instead of regenerating a page. RP 9 and RP 11 share one pipeline, registered gaps fail loudly, and nothing leaves the machine. 91 MCP tools let a client such as Claude, Cursor or Trae drive it directly.

**Where it stops, in full.** It has the smallest community of the three (59 stars). Setup is the heaviest: Node, Python, plus a local Axure install and a blank template before you can produce a native file. There is no cloud collaboration and no share link, only a single-file HTML export you host yourself. The design-spec library is far thinner than a workspace product: 26 theme presets and a token-scale audit. Annotations can be read into a PRD but cannot yet be authored on the canvas.

**Pick it when** the deliverable must be a native Axure file and a local, command-driven toolchain is acceptable.

## The only fork in the road

Ask one question: **does the final deliverable have to be a `.rp` that someone else keeps editing?**

- Yes: only route 3 produces one directly; route 2 needs an import step.
- Not necessarily: routes 1 and 2 give a better overall experience, and the toolchain is not worth the friction.

Second question: **do you need to see what changed?** If diffs, review and rollback matter, the text source in route 3 is the only answer. If not, all three qualify.

## The part nobody likes to say

Whichever route you take, the AI's first draft is not the deliverable. In a measured run on a 960×620 screenshot, the pipeline produced 57 widgets and 98.89% pixel similarity while **zero widgets carried editable text**, because that machine had no OCR. AI builds the skeleton and removes the repetitive work; a human still signs off. The routes differ in how useful the handoff is:

- An online prototype means redrawing it in Axure
- An imported Axure project keeps the structure but not a diffable source
- A native `.rp` plus text source keeps both, so one edit is visible as one edit

## Choose by constraint, not by feature list

| Hard constraint | Route |
|---|---|
| Deliverable must be a native Axure file | return_rp |
| Team needs online collaboration and share links | hosted SaaS |
| One workflow from requirement to PRD | Axhub Make |
| Design assets cannot enter a third-party cloud | return_rp |
| Zero install, stakeholder opens a link | hosted SaaS |
| An agent should edit layers and the change should be reviewable | return_rp |

## Disclosure

Metrics come from the GitHub and npm registry APIs on 2026-12-12 and will drift. Strengths and limitations are taken from each project's public documentation; no speculation about unreleased features. return_rp is this project, and its weaknesses above are held to the same standard as its competitors'. Not affiliated with Axure.

---

Repository: <https://github.com/karlmoriaty/AxureRP-return-rp> · Docs: <https://karlmoriaty.github.io/AxureRP-return-rp/> · Gitee mirror: <https://gitee.com/karlmoriaty_3a0f/AxureRP-return-rp>
