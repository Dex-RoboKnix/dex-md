import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Checks the workflow text that the agent reads: the nine skills, the why-ladder, the node template and the rules.
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8').replace(/\r\n/g, '\n');
const SKILLS = ['dex', 'dex-grill', 'dex-wayfind', 'dex-spec', 'dex-implement', 'dex-review', 'dex-checkpoint', 'dex-loop', 'dex-sprint'];

test('all nine skills are present, named in their frontmatter', () => {
  for (const s of SKILLS) assert.match(read(`skills/${s}.md`), new RegExp(`^---\\nname: ${s}\\n`), s);
});

test('every skill opens with the one-line signal, with its own name and "say park"', () => {
  for (const s of SKILLS) {
    const t = read(`skills/${s}.md`);
    const line = t.split('\n').find((l) => l.startsWith('[<vault> vault] '));
    assert.ok(line, `${s}: no opening line`);
    assert.match(line, /Say park to save a thought for later\.$/, s);
    const name = s === 'dex-sprint' ? 'Sprint:' : `${s} `;
    assert.ok(line.startsWith(`[<vault> vault] ${name}`), `${s}: opening line names "${line}"`);
  }
});

test('no skill, rule or method page describes agent teams', () => {
  const files = ['dex.md', 'templates/dex-claude.md', ...SKILLS.map((s) => `skills/${s}.md`), ...fs.readdirSync(path.join(ROOT, 'method')).map((f) => `method/${f}`)];
  for (const f of files) assert.doesNotMatch(read(f), /Haiku|orchestrator|spec-writers|8 agents|Sonnet team/, f);
});

test('rule 17 and dex-grill mark what the agent posts, so inbox never reads it as the owner\'s answer', () => {
  for (const f of ['dex.md', 'method/01-rules.md']) {
    const rule = read(f).split('\n').find((l) => l.startsWith('17. **Consent is per action'));
    assert.ok(rule, `${f}: no rule 17`);
    assert.match(rule, /End anything you post on GitHub with the hidden line `<!-- dex:agent -->`, so it is never read back as the owner's answer\.$/, f);
  }
  assert.match(read('skills/dex-grill.md'), /- \*\*Post the answers\*\*[^\n]*`<!-- dex:agent -->`/);
  assert.match(read('engine/build/lib/p6/inbox-events.mjs'), /export const AGENT_MARK = '<!-- dex:agent -->';/);
});

test('a session reads late answers first: dex.md, the CLAUDE.md template and dex-loop say inbox, then resume, then answer, then brief', () => {
  assert.match(read('dex.md'), /In a built vault, read late answers first: `vault\.mjs inbox`, then `vault\.mjs resume`; record each answer it lists with `vault\.mjs answer` and carry on from that question\. Then `vault\.mjs brief`/);
  const t = read('templates/dex-claude.md');
  assert.match(t, /^8\. \*\*Late answers first\.\*\* At the start of a session, and on each `\/loop` tick, run `node dex-vault\/\.dex\/vault\.mjs inbox`, then `vault\.mjs resume`, then `vault\.mjs brief`, before anything else\. No `dex-vault\/` in this folder: find the matter first/m);
  assert.match(t, /^1\. \*\*The human decides\.\*\*[^\n]*`<!-- dex:agent -->`/m);
  assert.match(t, /commands: [^)]*\bpark, resume, inbox, answer\b/);
  const loop = read('skills/dex-loop.md');
  assert.ok(loop.indexOf('## 0b. Late answers first') > 0 && loop.indexOf('## 0b. Late answers first') < loop.indexOf('## 1. Pick the issue'), 'dex-loop reads late answers before it picks');
  assert.match(loop, /node dex-vault\/\.dex\/vault\.mjs inbox\nnode dex-vault\/\.dex\/vault\.mjs resume\nnode dex-vault\/\.dex\/vault\.mjs brief\n/);
  assert.match(loop, /Each run ends one way: send the human one message, decide there is nothing to send, or park a new question/);
});

test('0.13 (M1 #120): a session finds its dex.md first, in dex.md, every skill and the template; rule 2 names the consultant write', () => {
  const md = read('dex.md');
  assert.match(md, /^0\. \*\*Find the matter\.\*\* Look for `dex\.md` in the start folder, each parent and each immediate subfolder\./m);
  assert.match(md, /In Claude Code type `\/dex`\. In any other harness say: \*\*"Find the dex\.md for this folder/);
  for (const f of ['dex.md', 'method/01-rules.md']) {
    const rule = read(f).split('\n').find((l) => l.startsWith('2. **Write only inside `dex-vault/`.**'));
    assert.match(rule, /from a `scope: full` vault only, one issue file at a time into another dex\.md instance's `dex-vault\/05_actions\/issues\/`/, f);
  }
  for (const s of SKILLS.filter((x) => x !== 'dex')) assert.match(read(`skills/${s}.md`), /\*\*Find the matter first\.\*\* No `dex-vault\/` in this folder: run `\/dex`/, s);
  assert.match(read('skills/dex.md'), /never the owner's project work files/);
  assert.match(read('method/02b-existing-vault.md'), /^\| 0\.13\.0 \|/m);
});

test('the quiet outbox: dex-loop and the CLAUDE.md template send only what digest gives, at most one a day', () => {
  const loop = read('skills/dex-loop.md');
  assert.match(loop, /`node dex-vault\/\.dex\/vault\.mjs digest` decides what the message may hold: only what is not in `06_journal\/reported\.md` yet, at most one digest a day unless the human asks \(`--asked`\)\. When it says nothing new, send nothing\./);
  assert.match(loop, /vault\.mjs timer done --event <id>/);
  const t = read('templates/dex-claude.md');
  assert.match(t, /^8\. \*\*Late answers first\.\*\*[^\n]*A run sends the human only what `vault\.mjs digest` gives: nothing already told, at most one digest a day unless asked\.$/m);
  assert.match(t, /commands: [^)]*\binbox, answer, timer, digest\b/);
});

test('rules read 1 to 22 in order, in dex.md and in method/01-rules.md', () => {
  for (const f of ['dex.md', 'method/01-rules.md']) {
    const nums = read(f).split('\n').filter((l) => /^\d+\. \*\*/.test(l)).map((l) => Number(l.split('.')[0]));
    const rules = nums.slice(nums.indexOf(1), nums.indexOf(22) + 1);
    assert.deepEqual(rules, Array.from({ length: 22 }, (_, i) => i + 1), f);
  }
});

test('the why-ladder has six rungs, Pattern first', () => {
  const rows = read('docs/slant-flow.md').split('\n').filter((l) => /^\| \d \| /.test(l)).map((l) => l.split('|')[2].trim());
  assert.deepEqual(rows, ['Pattern', 'Procedure', 'Process', 'Policy', 'Principles', 'Values']);
  const order = (t, parts, f) => parts.reduce((at, p) => { const i = t.indexOf(p, at); assert.ok(i >= 0, `${f}: "${p}" missing or out of order`); return i; }, 0);
  order(read('dex.md'), ['the slant question', 'why-ladder', '6 Pattern, 5 Procedure', 'Process, Policy, Principles, Values', '**only**'], 'dex.md');
  order(read('method/03-first-run.md'), ['6 Pattern', '5 Procedure', '4 Process, 3 Policy, 2 Principles, 1 Values'], 'method/03-first-run.md');
  for (const f of fs.readdirSync(path.join(ROOT, 'docs/use-cases')).filter((f) => /^\d\d-/.test(f))) order(read(`docs/use-cases/${f}`), ['6 Pattern', '5 Procedure'], f);
  assert.match(read('docs/dexspine.md'), /six rungs[^.]*\. You start at Pattern/);
});

test('every node folder gets Needs and Wants after the owner\'s words', () => {
  for (const f of ['engine/vault.mjs', 'engine/build/src/vault.mjs']) {
    assert.match(read(f), /## Owner's words \(verbatim\)\n\$\{owner\}\n\n## Needs\n-\n\n## Wants\n-\n/, f);
  }
});

// 0.11.0: what the first user test taught. Each test names the rule or lesson it holds the text to.
const METHOD = () => fs.readdirSync(path.join(ROOT, 'method')).map((f) => `method/${f}`);
const SHIPPED = () => ['dex.md', 'templates/dex-claude.md', ...SKILLS.map((s) => `skills/${s}.md`), ...METHOD()];

test('no SK skill library: SK- appears only where the method describes the older system to sort or convert', () => {
  for (const f of SHIPPED()) {
    const lines = read(f).split('\n').filter((l) => /SK-/.test(l));
    for (const l of lines) assert.match(l, /SK skill library|name `SK-` skills|without skill IDs/, `${f}: ${l.slice(0, 80)}`);
  }
  assert.ok(!fs.existsSync(path.join(ROOT, 'method/05-skill-library.md')), 'the skill library file is gone');
  const angles = read('method/05-question-angles.md');
  for (const r of ['`dex-grill`', '`task`', '`research`', '`dex-spec`']) assert.ok(angles.includes(r), `route ${r}`);
});

test('no "five skills" left in dex.md, the method, the skills or the docs', () => {
  const docs = fs.readdirSync(path.join(ROOT, 'docs'), { recursive: true }).filter((f) => f.endsWith('.md')).map((f) => `docs/${f.replace(/\\/g, '/')}`);
  for (const f of [...SHIPPED(), ...docs]) assert.doesNotMatch(read(f), /five (suggested )?skills|first five skills/i, f);
});

test('Step 1 (0.13.1, slant-first): five questions, then issues; older items become one clean-up issue (dex.md and method 03)', () => {
  assert.match(read('dex.md'), /3\. \*\*Five questions, then issues\.\*\*[^\n]*one clean-up issue/);
  assert.match(read('dex.md'), /ask \*\*the slant question\*\*, and only that/);
  const s3 = read('method/03-first-run.md');
  assert.match(s3, /### Stage 3\. Five questions, then issues/);
  assert.match(s3, /Ask \*\*the slant question\*\*, and only that/);
  assert.match(s3, /\*\*Keep as material:\*\*[\s\S]*\*\*Bring it in:\*\*[\s\S]*\*\*Archive:\*\*[\s\S]*\*\*Leave out:\*\*/);
  assert.match(s3, /never done by Dex: it becomes one clean-up issue/, 'rule 16: the owner\'s files are never moved by Dex');
});

test('the upgrade backfills what each newer version added (02b section 0, dex.md section 2)', () => {
  const w = read('method/02b-existing-vault.md');
  assert.ok(w.indexOf('### 0. Upgrade') >= 0 && w.indexOf('### 0. Upgrade') < w.indexOf('### The walk'), 'section 0 comes before the walk');
  for (const v of ['| 0.9 |', '| 0.10 |', '| 0.10.1 |', '| 0.11.0 |', '| 0.11.1 |']) assert.ok(w.includes(v), `delta row ${v}`);
  assert.match(w, /scaffold`? \(it adds missing sections and never changes a line already written\)/);
  assert.match(read('dex.md'), /run the \*\*upgrade\*\* \(02b section 0\) as \*\*one plan\*\*/);
  assert.ok(w.includes('| 0.13.1 |') && /one plan on one yes/.test(w), '0.13.1: the upgrade is one plan on one yes');
});

test('Needs and Wants are saved on the rung\'s hu node, in every place that says where', () => {
  for (const f of ['dex.md', 'method/03-first-run.md', 'docs/slant-flow.md', 'method/07-vault-format.md']) assert.match(read(f), /`hu` node[^.]*L4\.hu/, f);
});

test('rules 12, 18 and 20 hold in the method text', () => {
  const angles = read('method/05-question-angles.md');
  assert.doesNotMatch(angles, /word for word into the node/, 'rule 12: the node gets the spelling-checked copy');
  assert.match(angles, /Apply them only on the human's yes \(rule 18\)/);
  const s3 = read('method/03-first-run.md');
  assert.doesNotMatch(s3, /dex-reviewer|p3\/subagent-plan|\| Subagent \|/, 'rule 20: Stage 4b proposes no subagent');
});

test('method 03 Stage 4 step 4 is the claims step, and the file formats live in 07', () => {
  const s3 = read('method/03-first-run.md');
  assert.match(s3, /\n4\. \*\*Claims\.\*\* Write `04_claims\/ledger\.md`: one statement per row/);
  assert.doesNotMatch(s3, /`HANDOFF\.md` \(written once at the end of Stage 4/, 'the HANDOFF template is not inside a stage step');
  const f7 = read('method/07-vault-format.md');
  assert.match(f7, /`HANDOFF\.md` \(written once at the end of Stage 4/);
  assert.match(f7, /`next` is `<route>: <one specific question or action>` or `-`/);
});

test('one action Status set and one Next form, in 07, read by the audit', () => {
  const f7 = read('method/07-vault-format.md');
  assert.match(f7, /`proposed`, `open`, `doing`, `done`, `parked`, `dropped`/);
  const tool = read('engine/build/src/vault-additions.js');
  assert.match(tool, /const STATUSES = \['proposed', 'open', 'doing', 'done', 'parked', 'dropped'\];/);
  assert.match(tool, /const ROUTES = \['dex-grill', 'task', 'research', 'dex-spec'\];/);
});

test('rule 3 names the owner\'s own inbox as an exception, the same way in dex.md and method 01', () => {
  for (const f of ['dex.md', 'method/01-rules.md']) assert.match(read(f), /\*\*The owner's own inbox\.\*\* On the owner's request, each time, a draft may be emailed to the owner's own address and nowhere else[^\n]*Record each send in `RUNLOG\.md` with the message id/, f);
});

test('document mode is in dex.md, 03b, dex-implement and dex-review, with the same machine check', () => {
  for (const f of ['dex.md', 'method/03b-skills-loop.md', 'skills/dex-implement.md', 'skills/dex-review.md']) {
    const t = read(f);
    assert.match(t, /document mode/i, f);
    assert.match(t, /audit --output <file>/, f);
  }
});

test('rule 22: every interruption is an addition; a closed question never stalls the agreed work; only a typed stop waits, in every file that guides the agent', () => {
  for (const f of ['dex.md', 'method/01-rules.md']) {
    const t = read(f);
    assert.match(t, /22\. \*\*Get back on track\.\*\*/, f);
    assert.match(t, /Every interruption is an addition, never a stop/, f);
    assert.match(t, /A question comes back closed or denied:\*\* deal with any new message from the human, carry on with the recommended option wherever the work is already agreed/, f);
    assert.match(t, /Anything outward still waits for its own yes \(rule 17\)/, f);
    assert.match(t, /Only a typed stop \(stop, pause, wait\) means wait/, f);
    assert.match(t, /ask the held question again as it was asked/, f);
    assert.doesNotMatch(t, /Do not ask it again on your own/, f);
  }
  assert.equal(read('dex.md').split('22. **Get back on track.**')[1].split('\n## 2.')[0], read('method/01-rules.md').split('22. **Get back on track.**')[1].trimEnd().replace(/\s+$/, '') + '\n', 'rule 22 is the same in dex.md and method/01-rules.md');
  assert.match(read('skills/dex-grill.md'), /Closed or denied popup:\*\* an addition, never a stop/);
  assert.match(read('skills/dex-loop.md'), /A closed or denied popup is an addition, not a stop/);
  assert.doesNotMatch(read('skills/dex-grill.md'), /Do not re-ask the same thing|Do not ask them again on your own/);
  assert.match(read('templates/dex-claude.md'), /Get back on track\.\*\* Every interruption is an addition\. If a question comes back closed or denied/);
});

test('dex.md opens with an explanation for people, above the rules, and tells the agent where its instructions start', () => {
  const d = read('dex.md').replace(/\r\n/g, '\n');
  const rules = d.indexOf('\n## 1. Rules');
  assert.ok(rules > 0);
  const opening = d.slice(0, rules);
  for (const h of ['## What Dex is', '## Who it is for', '## What problems it solves', '## What you get', '## A first session', '## How it works', '## How it works best', '## What it is not', '## Where it is going', '## Start']) assert.ok(opening.includes('\n' + h + '\n'), h);
  assert.match(opening, /\*\*Agent:\*\* this opening part explains Dex to people\. Your instructions start at section 1, Rules\./);
  const lines = opening.split('\n').length;
  assert.ok(lines >= 100 && lines <= 140, `opening is ${lines} lines`);
  assert.ok(d.split('\n').length <= 300, 'dex.md stays at or under 300 lines');
});

test('held questions live in 07_inbox/held, which the vault format and the upgrade table describe', () => {
  assert.match(read('method/07-vault-format.md'), /held questions in held\/ \(one file per skill and issue, each with a DEX838 line\)/);
  assert.match(read('method/02b-existing-vault.md'), /held questions are tracked files in `07_inbox\/held\/`/);
  assert.doesNotMatch(read('dex.md'), /07_inbox\/held\/?[^\n]*gitignore/);
});

test('the stage field is set after each stage and read on a new session', () => {
  assert.match(read('method/07-vault-format.md'), /stage: <the last stage finished: 2, 3, 4, 4b, 5, 6 or 6b> \| built/);
  assert.match(read('method/03-first-run.md'), /Stage 7 sets `stage: built`/);
  assert.doesNotMatch(read('method/03-first-run.md'), /stage: (setup|grill)/);
  assert.match(read('dex.md'), /If `stage` in `dex-vault\/00_index\.md` is not `built`, the install stopped part-way/);
});
