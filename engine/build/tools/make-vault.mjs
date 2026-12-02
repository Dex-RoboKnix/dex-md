#!/usr/bin/env node
// Build src/vault.mjs (the Dex vault tool) from the 0.8 base tool: rename mof to dex-vault, then add the Dex commands.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let v = fs.readFileSync(path.join(ROOT, 'base/src/vault.mjs'), 'utf8').replace(/\r\n/g, '\n');
// The tool reports the version it was built at: one source, the repo's package.json.
const VERSION = JSON.parse(fs.readFileSync(path.join(ROOT, '../../package.json'), 'utf8')).version;
const add = fs.readFileSync(path.join(ROOT, 'src/vault-additions.js'), 'utf8').replace(/\r\n/g, '\n').split('__DEX_VERSION__').join(VERSION);

const swap = (a, b, all = true) => { if (!v.includes(a)) console.log('not found:', a.slice(0, 50)); v = all ? v.split(a).join(b) : v.replace(a, b); };
// 0.11.0: one way to ask (dex-grill) instead of the SK skill library; older SK- values are still read
swap("const nextCol = next ?? (nd.key === 'llm' ? '-' : nd.key === 'hu' ? `SK-JOURNAL: ${question}` : `SK-GRILL: ${question}`);", "const nextCol = next ?? (nd.key === 'llm' ? '-' : `dex-grill: ${question}`);", false);
swap(".replace(/^next: (SK-[A-Z]+): .*$/m, (_, sk) => `next: ${sk}: ${question}`)", ".replace(/^next: (SK-[A-Z]+|dex-grill): .*$/m, () => `next: dex-grill: ${question}`)", false);
// 0.11.0: scaffold adds sections a newer node template has to nodes that lack them, and changes nothing else
swap('let made = 0, kept = 0;', 'let made = 0, kept = 0, filled = 0;', false);
swap('if (fs.existsSync(file)) { kept++; continue; }', 'if (fs.existsSync(file)) { kept++; if (backfillSections(file)) filled++; continue; }', false);
swap('${kept} already there (left as they are). ${nodes().length} nodes in all.`);', '${kept} already there (left as they are). ${nodes().length} nodes in all.${filled ? ` Needs and Wants sections added to ${filled} existing node(s); nothing else in them changed.` : \'\'}`);', false);
swap('Dex MoF vault tool', 'Dex vault tool');
swap('MoF.md', 'dex.md');
swap('mof/.dex', 'dex-vault/.dex');
swap('inside mof/.', 'inside dex-vault/.');
swap('// mof\n', '// dex-vault\n');
swap(' mof/.dex/backup', ' dex-vault/.dex/backup');
v = v.replace(/\bmof\/(?!\.dex)/g, 'dex-vault/');
swap("import { fileURLToPath } from 'node:url';", "import { fileURLToPath, pathToFileURL } from 'node:url';\nimport { spawnSync } from 'node:child_process';", false);
// header: document the new commands
swap('// Paths come from this file\'s location', [
  '//   node dex-vault/.dex/vault.mjs modules',
  '//        list the bundled Dex modules (pure functions) with the node each serves and the input each expects.',
  '//   node dex-vault/.dex/vault.mjs run <module> --json \'{...}\'   (or --input file.json)',
  '//        run one bundled module and print its JSON result. Modules never write; they return what should be written.',
  '//   node dex-vault/.dex/vault.mjs classify [folder]',
  '//        list a folder\'s top level (names only) and classify it: blank, blank-with-context or in-flight; lists secret-class files.',
  '//   node dex-vault/.dex/vault.mjs checkpoint [--skill <name>] [--summary "<text>"] [--chapter "<text>"] [--now <ISO>]',
  '//        close a skill: fold, coverage, RUNLOG row, story chapter, then the vault check. Never applies a node change.',
  '//   node dex-vault/.dex/vault.mjs audit [--all] [--json] [--strict] | audit --output <draft.md> [--strict]',
  '//        the meaning check (check tests the shape): nodes that do not fit their question, open nodes with no route or a generic one,',
  '//        missing Needs and Wants, entry points older than this tool, action statuses. --output checks a draft\'s audience and trace list. Read-only.',
  '//   node dex-vault/.dex/vault.mjs park --skill <name> --question "<text>" [--issue <n>] [--repo <owner/name>] [--thought "<text>"]',
  '//        hold a question in dex-vault/07_inbox/held/<skill>[-<issue>].md, with a DEX838 line, so a later session on any machine comes back to it.',
  '//   node dex-vault/.dex/vault.mjs resume [--skill <name>]',
  '//        list every held question, oldest first, each line checked in strict mode, with any answer that came in on GitHub.',
  '//   node dex-vault/.dex/vault.mjs inbox [--dry-run]',
  '//        read the owner\'s new comments on each held question\'s issue (GitHub CLI) into 07_inbox/events/, once each.',
  '//   node dex-vault/.dex/vault.mjs answer --event <comment-id> --checked "<text>"',
  '//        record a late answer twice in the journal, mark it done and its question answered, and print where to resume.',
  '//   node dex-vault/.dex/vault.mjs timer add --due <ISO> --skill <name> --note "<text>" [--issue <n>] [--every 30m|12h|1d|1w] | timer list | timer done --event <id>',
  '//        follow-ups and schedules in 07_inbox/timers/; inbox turns each due timer into an event.',
  '//   node dex-vault/.dex/vault.mjs digest [--channel <name>] [--asked] [--dry-run]',
  '//        the one message a run may send: only what is not in 06_journal/reported.md yet, at most one a day unless asked.',
  '//   node dex-vault/.dex/vault.mjs brief [--dry-run] [--now <ISO>]',
  '//        the re-entry brief, after inbox and resume: done since the last brief (run numbers as receipts), arrived, waiting,',
  '//        the one next step, nodes to read first, next free ids, restore point. Records one brief row in 06_journal/reported.md.',
  '//   node dex-vault/.dex/vault.mjs issues [--json]',
  '//        the instance issues folder, 05_actions/issues/: each issue with its status and DEX838 line checked, what is blocked,',
  '//        and the next issue a loop can work. Read-only. With no issues there, dex-loop reads 05_actions/actions.md.',
  '//   node dex-vault/.dex/vault.mjs wayfind --check <file>',
  '//        check a wayfind block (destination, open decisions with routes, fog, out of scope; every item tagged). Read-only.',
  '//',
  '// Paths come from this file\'s location',
].join('\n'), false);
// main: register the new commands and make the dispatcher async-safe
const mainAt = v.indexOf('// ---- main');
if (mainAt < 0) throw new Error('main section not found');
v = v.slice(0, mainAt) + add + '\n' + v.slice(mainAt);
swap('const commands = { scaffold, place, adapt, fold, check, migrate };', 'const commands = { scaffold, place, adapt, fold, check, migrate, modules: modulesCmd, run: runCmd, classify: classifyCmd, checkpoint: checkpointCmd, park: parkCmd, resume: resumeCmd, inbox: inboxCmd, answer: answerCmd, timer: timerCmd, digest: digestCmd, brief: briefCmd, issues: issuesCmd, wayfind: wayfindCmd, audit: auditCmd };', false);
swap("<scaffold|place|adapt|fold|check|migrate>", "<scaffold|place|adapt|fold|check|audit|migrate|modules|run|classify|checkpoint|park|resume|inbox|answer|timer|digest|brief|issues|wayfind>", false);
swap('commands[cmd](a);', 'Promise.resolve(commands[cmd](a)).catch((e) => die(`Error: ${e.message}`));', false);
fs.writeFileSync(path.join(ROOT, 'src/vault.mjs'), v);
console.log('wrote src/vault.mjs', v.split('\n').length, 'lines; remaining "mof" mentions:', (v.match(/\bmof\b/gi) || []).length);
