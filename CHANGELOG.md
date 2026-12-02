---
provenance: AAC
---

# Changelog

## Unreleased (0.13.0 candidate)

- **The re-entry brief (#115 phase 5).** `vault.mjs brief`, run after `inbox` and `resume`, opens a session by backing the human. It lists what was done since the last brief, each item with its run number as a receipt, then what arrived and what waits (oldest first), and the one next step. The next step is a late answer first, then a reminder that came due, then the oldest held question, then the loop or an owner-update. It also gives the nodes touched since the last brief to read first, the next free journal and claim ids (from the highest in use, not the count), and the restore point (changes not committed and the last commit; a commit always needs a yes). It records one `brief` row in `06_journal/reported.md`, so the next brief starts where this one ended; `--dry-run` records nothing. There is no praise the receipts cannot carry. New module `p6/brief`. It comes from the first live user run, where the owner usually comes back reactively and asked that part of the job be building real self-belief from the work delivered. The skill text that calls the brief lands in a `dex-loop-test` skill first. The brief reads journal entries from every `06_journal/` folder (`raw/`, `answers/` and any other), so the next free journal id is never one already used; found on its first live run in the DexRoboKnix vault.
- **The scope line (M1 #120).** `00_index.md` states the agent's reach: `scope: folder` (this folder and below) or `scope: full` (the owner's main project). `audit` reports a `scope` finding when the line is missing or unknown, or when a `folder` vault's `material:` points above the folder that holds dex.md.
- **The instance issues folder (M1 #120).** A vault with no tracker keeps its issues in `05_actions/issues/`, one file per issue with front matter (`status`, `blocked_by`, `order`) and one DEX838 line. `vault.mjs issues` lists them, checks each line and names the next issue a loop can work: open or proposed, its line parses, every blocker done. An unknown blocker counts as not done. `audit` reports an `issue` finding for a missing or broken line or an unreadable status. New module `p6/issue-pick`.
- **Skill frontmatter (M1 #120).** `p2/skill-frontmatter` reads a CRLF `SKILL.md` (Windows) the same as LF, and needs only `name` and `description`, as Claude Code does; `version` and `author` are read when present.
- **A folder that will not load dex.md is flagged (#117).** `audit` reports an `entry` finding when there is no `CLAUDE.md` beside dex.md, or when the one there has no `dex:managed` block. Without it, a session started in that folder never reads dex.md. The fix is Stage 4b, placed as a diff on a yes.

## 0.12.0 (2026-11-18)

- **Version.** dex.md, `package.json` and the vault tool report 0.12.0. dex.md pins dex-md `v0.12.0` and dexspine-core `444c024e`, where the DEX838 parser is now published. In the vault: the 0.12.0 row of the upgrade table.
- **Held questions leave the machine.** `park` writes `07_inbox/held/<skill>[-<issue>].md`, tracked with the vault, with one DEX838 line checked in strict mode before it is written. Several questions can be held at once; `resume` lists them oldest first, and a line that does not parse waits for the owner and is never acted on. An old `.dex/state/<skill>.json` moves across on the first `park` or `resume`.
- **A late answer arrives.** `vault.mjs inbox` reads the owner's comments on each held question's issue with the GitHub CLI and writes each new one as `07_inbox/events/<comment-id>.md`: a DEX838 line checked in strict mode, then the comment verbatim, status `pending`. A second pull adds nothing. Only the signed-in account's comments made after the question was parked count; other accounts are listed and never acted on, and comments the agent posted (ending in `<!-- dex:agent -->`) are skipped. One run at a time, held by a lock; without `gh` it says so and writes nothing. New module `p6/inbox-events`.
- **The next run resumes it.** A session starts by reading late answers: `inbox`, then `resume`, which now lists each held question with any answer that came in on GitHub. `vault.mjs answer --event <id> --checked "<copy>"` records the answer twice in a new journal entry (the comment verbatim and the spelling-checked copy, with the comment id as its source), marks the event `done` and the question `answered`, and prints where to carry on. An answer whose question is not held waits for the owner. CLAUDE.md gains rule 8 (late answers first) and the marker in rule 1; dex-loop reads late answers before it picks, and on each `/loop` tick. New module `p6/late-answer`.
- **Timers and a quiet outbox.** `vault.mjs timer add|list|done`: follow-ups and schedules the agent sets for itself, in `07_inbox/timers/` with a DEX838 line. `inbox` turns each due timer into an event (also without GitHub); a follow-up is then done and a schedule moves to its next time after now, so a week away fires it once. `vault.mjs digest` builds the one message a run may send: only what is not yet in `06_journal/reported.md`, nothing when nothing is new, and at most one digest a day unless the owner asks. New modules `p6/timer-due` and `p6/digest`.
- **The DEX838 parser is an engine module** (`p6/dex838-parse`), built by `tools/make-dex838.mjs` from the published dexspine-core parser at a pinned commit; a test checks the copy against that commit.
- **Rule 22.** Every interruption is an addition, never a stop. A question that comes back closed or denied does not stall the work: the agreed work carries on with the recommended option and the question stays held to confirm; outward steps still wait for their own yes. Only a typed stop means wait.
- **An opening for people.** dex.md now opens with what Dex is, who it is for, the problems it solves, what you get, a first session and how it works best, above the rules.

## 0.11.3 (2026-11-13)

- **Get back on track (rule 22).** A stopped or closed question means stop, say what is held and wait. An answer to something else parks the open question, deals with the new point, then asks the held question again as it was asked. The rule is in dex.md, `method/01-rules.md`, dex-grill, dex-loop and the CLAUDE.md template.
- **An install that stopped part-way carries on.** `stage` in `00_index.md` records the last stage finished (`2` to `6b`, then `built`). A new session reads it and offers to carry on from the next stage.
- **Rules mirror.** `method/01-rules.md` rules 2 and 3 now match dex.md (the Stage 4b exception and the pinned clones).
- **README.** A Start section: the download link, where to put the file, what to say, and what is needed.
- **Version.** dex.md, `package.json` and the vault tool report 0.11.3. In the vault: the CLAUDE.md managed block gains rule 7 and `stage` is set (see the upgrade table).

## 0.11.2 (2026-11-12)

- **Install needs no GitHub sign-in.** dex-md is public, so the pinned clones in dex.md section 3 need no sign-in. A sign-in is needed only for the private-repo option (Stage 1b) and for ShadowOS (Stage 6b, a private repo for now).
- **README header.** The README states the layer (L2), the licence (AGPL-3.0-or-later for the open Core edition) and the pre-1.0 status.
- **Licence text.** The full AGPL-3.0 text is in `LICENSE`.
- **Consistency pass.** Current names are used throughout, the licence wording is the same in every file, and the private-repo and ShadowOS notes match dex.md.
- **Send what you make.** dex-loop (hard rule 6) and dex-checkpoint (step 4) send every file made for the human to their device with `SendUserFile`, with a one-line caption; a path in the chat is not delivery. Working files and secrets are never sent.
- **Provenance on the skills.** Each of the seven skills in `skills/` carries `provenance: AAC` in its frontmatter.
- **Version.** dex.md, `package.json` and the vault tool report 0.11.2. Nothing in the vault changes on upgrade.
