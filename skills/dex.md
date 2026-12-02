---
name: dex
description: Start a dex session from any folder. Finds the folder's dex.md (the start folder, its parents and its immediate subfolders), reads it and its scope, makes each markdown file that helps an agent (CLAUDE.md, AGENTS.md, the dex skills) follow it, one change at a time with the reason and on a yes, then opens with inbox, resume and the re-entry brief. Use for "/dex", "start dex", or when a session started away from its dex.md.
provenance: AAC
---

**/dex** starts a dex session. The human runs it alone, or says one sentence in any other harness:

> Find the dex.md for this folder, read it, make the agent files here follow it one change at a time with your reason, and start a dex session.

It changes only the markdown files that were introduced to help an agent, never the owner's project work files.

## Opening line

```
[<vault> vault] dex start: <k> matter(s) found, <k> agent file(s) to check. Say park to save a thought for later.
```
Readable: name the vault, how many matters were found and how many agent files will be checked.

## Steps

1. **Find it** (read only; dex.md section 2, step 0).
   - Look for `dex.md` in the start folder, in each parent up to the drive root, and in each immediate subfolder.
   - A **matter** is a `dex.md` with a `dex-vault/00_index.md` beside it. A `dex.md` with no vault is listed apart, as "new, or a source copy".
   - **One matter:** say so and go on.
   - **Several:** list each with its stage and whether it has a managed `CLAUDE.md`, then ask which one this session is for, in one popup.
   - **None:** say so. Offer to start dex.md here (Stage 1) or stop.
2. **Read it.** Read the chosen `dex.md`, then `dex-vault/00_index.md`, `01_matter/slant.md` and the managed block in `CLAUDE.md`. Everything in dex.md applies from here on.
3. **Scope.** Read `scope:` in the `00_index.md` header (`full` or `folder`).
   - If it is missing, say so and propose one: `full` only for the owner's main project, `folder` for every other. Adding it is a vault write, on a yes.
   - Never reach beyond the scope while this session runs. `folder` is this folder and below.
4. **The agent files.** List the markdown files introduced to help an agent in the matter's folder: `CLAUDE.md` or `.claude/CLAUDE.md`, `AGENTS.md`, `GEMINI.md`, and the dex skills in `.claude/skills/`. The owner's project work files are never on this list and are never changed (rules 2 and 16).
5. **Make them dex, one at a time.** For each file, in the order above, say in one line what it lacks and why that matters. Then show the change as a diff and apply it only on a yes. Next file.
   - A file with a `dex:managed` block: compare the block with the version dex.md expects (the upgrade table in `method/02b-existing-vault.md`), and change only inside the block.
   - A file with no block: propose adding a marked block (Stage 4b rules). Never rewrite the owner's text around it.
   - **No `CLAUDE.md` at all:** propose placing `dex-claude.md` as `CLAUDE.md`. If an `AGENTS.md` exists, propose `@AGENTS.md` plus a Claude-only block, so it is never hidden. Then propose an `AGENTS.md` pointer for other harnesses if there is none.
   - The session-start rule (rule 8: inbox, resume, then brief) stays in each file; /dex sits beside it as the manual way in.
6. **Open the session:** `node dex-vault/.dex/vault.mjs inbox`, then `resume`, then `brief`. Show the brief as it is.
7. **Hand over to the loop.** Offer, in one popup: the brief's next step first, then `dex-loop` on the next issue, then "stop here".
8. End with `node dex-vault/.dex/vault.mjs checkpoint --skill dex --summary "<what was found and changed>"`.

## Hard rules
- Read first. Nothing is written before step 2, and nothing is changed without a yes to that one file.
- Only agent-helper markdown files are changed. Project work files are never touched.
- One popup at a time; a denied popup is held, never a stop (rule 22).
- Run every `vault.mjs` command from the folder that holds the chosen dex.md.
