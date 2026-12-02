import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// vault.mjs issues (M1 #120): the instance issues folder, 05_actions/issues/, read by a loop with no tracker.
const BUILD = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const TOOL = path.join(BUILD, 'src/vault.mjs');
const LIB = path.join(BUILD, 'dist/dex-lib.mjs');

function sandbox() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'dex-issues-'));
  const vault = path.join(root, 'dex-vault');
  const dex = path.join(vault, '.dex');
  fs.mkdirSync(dex, { recursive: true });
  fs.copyFileSync(TOOL, path.join(dex, 'vault.mjs'));
  fs.copyFileSync(LIB, path.join(dex, 'dex-lib.mjs'));
  const run = (...a) => spawnSync(process.execPath, [path.join(dex, 'vault.mjs'), ...a], { encoding: 'utf8', cwd: root });
  const write = (rel, text) => { fs.mkdirSync(path.dirname(path.join(vault, rel)), { recursive: true }); fs.writeFileSync(path.join(vault, rel), text); };
  return { root, vault, run, write };
}
const issue = (id, status, blockedBy, what) => `---\nid: ${id}\nstatus: ${status}\nblocked_by: ${blockedBy}\n---\n# ${what}\n\n\`\`\`\ndex(dex-loop, @issue:${id})["${what}"]\n\`\`\`\nReadable: ${what.toLowerCase()}.\n`;

test('two issues, one blocked by the other: issues names the unblocked one next', () => {
  const s = sandbox();
  s.write('05_actions/issues/I001.md', issue('I001', 'open', '-', 'Draft the letter'));
  s.write('05_actions/issues/I002.md', issue('I002', 'open', '[I001]', 'Send the letter'));
  const r = s.run('issues');
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /^I001 {2}open {2}Draft the letter$/m);
  assert.match(r.stdout, /Blocked: I002 waits for I001\./);
  assert.match(r.stdout, /Next: I001\./);
  const j = JSON.parse(s.run('issues', '--json').stdout);
  assert.equal(j.next, 'I001');
  assert.deepEqual(j.issues.map((x) => x.lineOk), [true, true]);
});

test('when the first is done the second is next; a CRLF issue file reads the same', () => {
  const s = sandbox();
  s.write('05_actions/issues/I001.md', issue('I001', 'done', '-', 'Draft the letter').replace(/\n/g, '\r\n'));
  s.write('05_actions/issues/I002.md', issue('I002', 'open', 'I001', 'Send the letter').replace(/\n/g, '\r\n'));
  assert.match(s.run('issues').stdout, /Next: I002\./);
});

test('an issue whose line does not parse is skipped with the reason, and never picked', () => {
  const s = sandbox();
  s.write('05_actions/issues/I001.md', '---\nid: I001\nstatus: open\n---\n# Broken\n\ndex(dex-loop, @issue:I001["unclosed\n');
  const r = s.run('issues');
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /I001 {2}open {2}line does not parse/);
  assert.match(r.stdout, /Skipped: I001: its DEX838 line does not parse\./);
  assert.match(r.stdout, /Next: none/);
});

test('wayfind --check passes a valid block, and exits 1 with the problems on a bad one (M1 #126)', () => {
  const s = sandbox();
  const good = '## Wayfind (#120, 2026-12-02)\n### Destination\n- 0.13 released. [DOCUMENT]\n### Open decisions\n- Phase reading (route: dex-grill) [UNSURE]\n### Fog\n- None. [MODEL]\n### Out of scope\n- 1.0. [DOCUMENT]\n';
  s.write('05_actions/work/wayfind-120.md', good);
  const ok = s.run('wayfind', '--check', 'dex-vault/05_actions/work/wayfind-120.md');
  assert.equal(ok.status, 0, ok.stdout + ok.stderr);
  assert.match(ok.stdout, /valid\. 1 open decision\(s\): dex-grill\./);
  s.write('05_actions/work/wayfind-bad.md', good.replace('(route: dex-grill)', '(route: wayfinder)').replace(/### Fog\n[^\n]*\n/, ''));
  const bad = s.run('wayfind', '--check', 'dex-vault/05_actions/work/wayfind-bad.md');
  assert.equal(bad.status, 1);
  assert.match(bad.stdout, /missing "### Fog"/);
  assert.match(bad.stdout, /unknown route "wayfinder"/);
});

test('no issues folder: issues says the loop reads actions.md, and writes nothing', () => {
  const s = sandbox();
  const before = fs.readdirSync(s.vault).sort();
  const r = s.run('issues');
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /No issues in 05_actions\/issues\/\. Without a tracker, dex-loop reads the rows of 05_actions\/actions\.md\./);
  assert.deepEqual(fs.readdirSync(s.vault).sort(), before);
});
