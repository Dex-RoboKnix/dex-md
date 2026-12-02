---
name: dex-wayfind
description: The step between dex-grill and dex-spec - it turns the grill's answers into a strategy (destination, open decisions with routes, fog, out of scope) and writes it into the node as a proposal applied on the human's yes. Use for "dex wayfind", or when dex-loop calls it because a grill left decisions open.
provenance: AAC
---

**Dex wayfind** sits between dex-grill and dex-spec. It shapes what the grill captured into a strategy before the spec is written, and keeps that reasoning in the node. The vault agent runs it alone (rule 20).

## Opening line

```
[<vault> vault] dex-wayfind #<n>: one block for node <id>, one yes to apply it. Say park to save a thought for later.
```
Readable: name the vault, the issue and the node the block is for.

## When it runs
- dex-loop calls it when a grill leaves open decisions or unknowns. A grill that settled everything goes straight to dex-spec.
- The human can ask for it at any time.

## Steps
1. **Read.** Read the grill's journal entries for the issue (`06_journal/answers/` and `raw/`), the issue body, and the node's `contextual.md`. Pick one node: the one whose question the work answers. If it is not clear, ask in one popup.
2. **Write the proposal** as `05_actions/work/<issue>/wayfind-<issue>.md`. It holds:
   - front matter;
   - one DEX838 line and a readable line;
   - this block, exactly:
     ```
     ## Wayfind (#<issue>, <date>)
     ### Destination
     - <where the work ends up, one or two lines> [TAG, source]
     ### Open decisions
     - <a decision still open> (route: dex-grill|task|research|dex-prototype|dex-spec) [TAG]
     ### Fog
     - <known to exist, not yet specified> [TAG]
     ### Out of scope
     - <what this work will not do> [TAG, source]
     ```
     Readable: four parts, every item tagged; each open decision names its route. A part with nothing in it says `- None. [MODEL]`.
   - The human's words go in the checked copy with the small print. Your reading is tagged `MODEL` or `UNSURE` and is never written as theirs.
3. **Check it:** `node dex-vault/.dex/vault.mjs wayfind --check <file>`. Fix every problem it lists, then check again.
4. **Send it** to the human's device, with a one-line caption.
5. **Ask once, in one popup:** apply the block to node `<id>`, change it, or not now. On a yes, add the block to the node's `contextual.md` above `## Agent reading`. Record the yes in the journal. Change nothing else in the node.
6. **Hand to dex-spec:**
   - The destination and the out-of-scope items become the spec's goal and its out-of-scope.
   - Decisions routed `dex-grill` go back to the human before the spec.
   - Decisions routed `task`, `research` or `dex-prototype` become their own actions.
   - The fog is named in the spec as not yet specified, never invented.
7. End with `node dex-vault/.dex/vault.mjs checkpoint --skill dex-wayfind --summary "<what was written and applied>"`.

> **Find the matter first.** No `dex-vault/` in this folder: run `/dex` (dex.md section 2, step 0), then run every command from the matter's folder.

## Hard rules
- Routes are dex routes, never `wayfinder:` labels. The node is the map; there is no map issue.
- Nothing in a node changes without the human's yes to that block.
- Never answer for the human: an open decision stays open until they answer it.
