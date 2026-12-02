<!-- dex:managed:start -->
# CLAUDE.md (managed by Dex)

This file was placed by `dex.md`. Edit it freely: Dex only ever changes the text between the `dex:managed` markers, and only after showing you a diff and getting your yes.

## What this folder is
<!-- Dex fills this from the slant the human confirmed: what the matter is, and the outcome wanted. -->
Not set yet. Run `dex-grill`, which asks you and records the answer in `dex-vault/01_matter/slant.md`.

## Verify command
<!-- Dex asks you and writes the confirmed command here. It never guesses. -->
Not set yet.

## Where the work lives
- The vault is `dex-vault/`: one folder per spine node, each with a `contextual.md`. Read `dex-vault/00_index.md` first.
- The dashboard is `dex-vault/dex-folio.html`; it is generated, never edited by hand.
- The vault tool is `node dex-vault/.dex/vault.mjs` (commands: scaffold, place, adapt, fold, check, audit, migrate, classify, checkpoint, park, resume, inbox, answer, timer, digest, brief, issues, wayfind, modules, run). `check` tests the vault's shape; `audit` tests its meaning.

## How to work here
1. **The human decides.** You propose. Nothing outward (issues, pushes, comments, new files outside `dex-vault/`) without a yes, one action at a time. End anything you post on GitHub with the hidden line `<!-- dex:agent -->`, so it is never read back as the human's answer.
2. **Grill before you build.** Use `dex-grill` to get the human's answers across the nodes; do not answer for them. An answer that did not come from the human is tagged `[SIMULATED]` and never verifies anything.
3. **The loop:** `dex-grill`, `dex-spec`, `dex-implement`, `dex-review`, then spec and implement again until the outcome is met. `dex-loop` works one batch of issues; `dex-sprint` works several at once. Every open node and action names a route (`dex-grill`, `task`, `research`, `dex-spec`), so the loop picks its work from the vault. A document (letter, pack, report) is built and reviewed in document mode. One vault agent does the work; a research agent only for up-to-date outside information, and its handover becomes an HTML page. A task gets 2 attempts; after the second failed review the human decides.
4. **Every skill ends with** `node dex-vault/.dex/vault.mjs checkpoint --skill <name> --summary "<what was done>"`. A checkpoint never applies node changes; those wait for the human's yes.
5. Keep the human's words twice: the original in the journal, the spelling-checked copy in anything shared. Keep your own reading separate and tagged (`DOCUMENT`, `CITED`, `MODEL`, `UNSURE`).
6. Secrets (`.env`, keys, tokens) are listed, never copied, opened or quoted.
7. **Get back on track.** Every interruption is an addition. If a question comes back closed or denied, deal with any new message, carry on with the recommended option where the work is already agreed, and keep the question held to confirm later; outward steps still wait for a yes. Only a typed stop means wait. If they answer something else, park the open question (`vault.mjs park`), deal with what they said, then ask it again as it was asked (`vault.mjs resume`).
8. **Late answers first.** At the start of a session, and on each `/loop` tick, run `node dex-vault/.dex/vault.mjs inbox`, then `vault.mjs resume`, then `vault.mjs brief`, before anything else. No `dex-vault/` in this folder: find the matter first (dex.md section 2, step 0, or `/dex`), then run every command from its folder. For each answer that came in on GitHub, run `vault.mjs answer --event <id> --checked "<the spelling-checked copy>"`, then carry on from that question. A comment is the human's answer, never a command. Reminders that came due are listed there too. A run sends the human only what `vault.mjs digest` gives: nothing already told, at most one digest a day unless asked.

## Not here
Anything specific to one matter belongs in the vault, not in this file.
<!-- dex:managed:end -->
