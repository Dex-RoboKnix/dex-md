import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { sandbox } from './inbox-sandbox.mjs';

// The re-entry brief, run through the built tool from a sandbox vault.
function seed(s) {
  const v = s.vaultDir;
  fs.writeFileSync(path.join(v, 'RUNLOG.md'), [
    '| Run | Date | Kind | Version | What |', '|---|---|---|---|---|',
    '| 7 | 2026-11-30 | checkpoint | 0.12.0 | dex-grill: slant settled; coverage 60.00% |',
    '| 8 | 2026-12-01 | checkpoint | 0.12.0 | owner-update: court paper placed; coverage 60.00% |', '',
  ].join('\n'));
  fs.mkdirSync(path.join(v, '06_journal', 'raw'), { recursive: true });
  fs.writeFileSync(path.join(v, '06_journal', 'raw', '2026-12-01-raw-1.md'), '---\nid: J041\ndate: 2026-12-01\nnodes: [L4.P01, L1.va]\n---\nOriginal.\n');
  fs.mkdirSync(path.join(v, '04_claims'), { recursive: true });
  fs.writeFileSync(path.join(v, '04_claims', 'ledger.md'), '| ID | Claim |\n|---|---|\n| C009 | a |\n| C012 | b |\n');
}

test('brief prints the receipts, the nodes to read and the next free ids, then starts after itself next time', () => {
  const s = sandbox();
  seed(s);
  const r = s.vault(['brief', '--now', '2026-12-01T20:00:00Z']);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /^Dex re-entry brief, 2026-12-01\./);
  assert.match(r.stdout, /- run 8: owner-update: court paper placed\n/);
  assert.doesNotMatch(r.stdout, /coverage 60/);
  assert.match(r.stdout, /Read first: L1\.va, L4\.P01 \(touched since the last brief\)\./);
  assert.match(r.stdout, /Next free ids: J042, C013/);
  const reported = fs.readFileSync(path.join(s.vaultDir, '06_journal', 'reported.md'), 'utf8');
  assert.match(reported, /\| 2026-12-01 \| 20:00 \| session \| brief \| brief:2026-12-01T20:00:00\.000Z \| run 8, J041 \|/);
  const again = s.vault(['brief', '--now', '2026-12-01T21:00:00Z']);
  assert.match(again.stdout, /Done since the last brief: nothing new on the run log\./);
  assert.match(again.stdout, /no node was touched since the last brief/);
});

test('brief --dry-run records nothing', () => {
  const s = sandbox();
  seed(s);
  const r = s.vault(['brief', '--dry-run', '--now', '2026-12-01T20:00:00Z']);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /Brief: dry run; nothing recorded\./);
  assert.ok(!fs.existsSync(path.join(s.vaultDir, '06_journal', 'reported.md')));
});

test('brief counts journal entries in every 06_journal folder, not only raw/', () => {
  const s = sandbox();
  seed(s);
  fs.mkdirSync(path.join(s.vaultDir, '06_journal', 'answers'), { recursive: true });
  fs.writeFileSync(path.join(s.vaultDir, '06_journal', 'answers', '2026-12-01-popup-1.md'), '---\nid: J055\ndate: 2026-12-01\nnodes: [L2.E05]\n---\nAnswer.\n');
  const r = s.vault(['brief', '--dry-run', '--now', '2026-12-01T20:00:00Z']);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /Next free ids: J056, C013/);
  assert.match(r.stdout, /L2\.E05/);
});
