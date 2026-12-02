---
provenance: AAC
source: dex.md 0.9 section 3b
---

## 3b. The dex skills loop

After the vault is built, the work runs as a loop of the dex skills, installed in Stage 4b. Each one is a prototype: it is corrected after it has been run on a real project.

```
dex-grill -> dex-spec -> dex-implement -> dex-review -> (dex-spec -> dex-implement -> dex-review) until the outcome is met
every skill ends with: dex-checkpoint
```

| Skill | Does | Who |
|---|---|---|
| `dex-grill` | grills the human, one ticket or node at a time, up to 3 independent questions per popup, the human's words kept twice | the vault agent; a research agent only for up-to-date outside information |
| `dex-spec` | turns settled grill answers into a spec of 5 phases of tracer bullets. The spec is a DRAFT; it is **finalised late**, after the first slice has taught what the draft got wrong, and only after a `dex-review` PASS | the vault agent |
| `dex-implement` | builds one phase at a time against the FINAL spec. A builder never edits a FINAL spec: a disagreement becomes a dispute note | the vault agent |
| `dex-review` | checks the build against the spec: acceptance coverage, drift, tests that really test what they are named for, and devops checks | the vault agent, which says it built what it reviews; the human's verdict is the independent check |
| `dex-checkpoint` | the judgement half of a checkpoint (the verbatim journal and the node proposals for the human's yes); `vault.mjs checkpoint` does the mechanics | the vault agent |

**The pace is the human's choice** (asked at the start of `dex-implement`): **one phase at a time** (build, gate and review a phase, checkpoint, then the next; the default) or **all phases, one review** (every phase built and gated, then one review of the whole diff). One phase at a time catches a mistake before it is repeated; all phases finishes sooner. Offer it once a first phase has passed a review, or when the work is well understood.

**Code or documents.** Many matters produce documents, not code: a letter, a pack, a report, a plan. Then `dex-spec`, `dex-implement` and `dex-review` run in **document mode**:

- a phase is one document, drafted in `07_inbox/`;
- the acceptance list is the vault's output rules: a `RULES.md` section on outputs if the vault has one, otherwise the defaults below;
- the machine check is `node dex-vault/.dex/vault.mjs audit --output <file>`, in place of tests and lint.

The defaults:
1. The draft names who it is for.
2. It ends with, or carries in its header, a trace list: the claim IDs and source IDs it uses, the vault commit it was built from, and a count of its statements by tag.
3. Anything not checked by the owner is shown as unchecked.
4. In a regulated matter, a point of law or remedy is marked "owner's argument, adviser to confirm".
5. The owner's own wording is kept, and every change to it is listed in the header with why.

**Routes.** Every open node and every action names one route: `dex-grill` (only the human can answer), `task` (the agent shows what it would do, then does it on a yes), `research` (a research agent, handover as an HTML page) or `dex-spec` (something to build). These are the issue types dex-loop runs, so the loop picks its next batch straight from the nodes and `05_actions/actions.md` (section 5).

**Wayfind, between grill and spec.** When a grill leaves decisions or unknowns open, `dex-wayfind` writes one block for the node: the destination, the open decisions each with its route, the fog (known but not yet specified) and what is out of scope, every item tagged. `vault.mjs wayfind --check` checks it; it is applied to the node on the human's yes, then `dex-spec` takes the destination and the out-of-scope as its goal and limits.

**A session starts** with `inbox`, `resume` and `brief`. Started in the wrong folder, or in another harness, `/dex` (or its one sentence) finds the matter first (dex.md section 2, step 0).

**No tracker.** A private vault or a dex.md instance keeps its issues in `05_actions/issues/`; dex-loop runs `vault.mjs issues` and takes the issue it names, then falls back to the rows of `05_actions/actions.md`.

**The consultant flow** (a `scope: full` vault only). Read the instance (its dex.md, `00_index.md` and issues), grill the owner, draft one issue file, check its DEX838 line with this vault's parser, show it, and write it into the instance's `dex-vault/05_actions/issues/` on a yes to that file. The instance's own agent does the work; the consultant never does, and never runs the instance's tool.

**Limits (rule 20).** One vault agent does the work. A task gets **2 attempts**; after the second failed review round the human decides: park it, change the spec, or try a stronger model. A retry must carry a new change, otherwise it is refused and not counted. **Research agents** are the only subagents: started when an answer needs up-to-date information that is not in memory or the vault (a web search, scraping a site). Each one hands over in flight; the vault agent turns that text into an HTML page for the human and checks every claim in it before using it.

**Every finding is checked before it is acted on.** Reviewers (people or models) are advisory. A claim in a review is verified against the text before anything changes.

### Step 2: keeping the work going

The loop is step 2 of dex.md. Two skills run it: `dex-loop` works one batch of issues through the skills above, and `dex-sprint` runs several batches at once, gathering their questions into one popup per round (at most four).

1. **Working doesn't mean changing.** Reading, mapping, drafting and suggesting run freely. Each change (a file outside the working area, an issue comment or close, a commit, a push, a deploy) needs the human's yes to that change.
2. **Next actions.** When an issue closes, offer up to three next actions in one popup, the recommended one first: the next issue in the batch, a follow-up the work surfaced, or "stop here". Nothing starts before the human picks.
3. **When the slant is achieved.** A slant is achieved when every loop under it has met its success criteria (P05) and the human agrees. Until then, step 2 keeps going.
4. **Tool work is kept apart from project work.** During a project run, an idea for dex.md itself is filed as an issue, and the project keeps using dex.md at its pinned version. Changes to dex.md are made between runs and tagged.
