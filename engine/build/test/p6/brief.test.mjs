import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { run } from '../../lib/p6/brief.mjs';

const NOW = '2026-12-01T19:00:00.000Z';
const runs = [118, 119, 120, 121, 122, 123, 124, 125].map((n) => ({ n, date: '2026-12-01', summary: `owner-update: step ${n}` }));
const journal = [
  { id: 'J318', date: '2026-12-01', nodes: ['L4.P01'] },
  { id: 'J320', date: '2026-12-01', nodes: ['L4.P01', 'L3.P03'] },
  { id: 'J325', date: '2026-12-01', nodes: ['L1.P02'] },
];

test('bad input is refused with a reason', () => {
  assert.equal(run(null).ok, false);
  assert.match(run({ now: 'x' }).error, /ISO/);
  assert.match(run({ now: NOW, runs: [{ n: '1', summary: 'x' }] }).error, /integer n/);
  assert.match(run({ now: NOW, journal: [{ id: '318' }] }).error, /J123/);
});

test('first brief: the last five runs, with receipts, and the next free ids from the highest id in use', () => {
  const r = run({ now: NOW, runs, journal, claims: { ids: ['C001', 'C394', 'C410', 'C200'] } });
  assert.equal(r.ok, true);
  assert.match(r.text, /^Dex re-entry brief, 2026-12-01\./);
  assert.match(r.text, /Done lately \(first brief\): 5 runs, 3 journal entries\./);
  assert.doesNotMatch(r.text, /run 120:/);
  assert.match(r.text, /- run 125: owner-update: step 125/);
  assert.match(r.text, /Next free ids: J326, C411 \(from the highest in use, not the count\)\./);
  assert.deepEqual(r.read, ['L1.P02', 'L3.P03', 'L4.P01']);
});

test('first brief: only journal entries from the first shown run on', () => {
  const old = [{ id: 'J010', date: '2026-10-01', nodes: ['L6.P04'] }, ...journal];
  const r = run({ now: NOW, runs, journal: old });
  assert.match(r.text, /5 runs, 3 journal entries\./);
  assert.ok(!r.read.includes('L6.P04'));
});

test('since the last brief: only newer runs and journal entries; older ones are counted, not listed', () => {
  const r = run({ now: NOW, since: { run: 118, journal: 'J318' }, runs, journal });
  assert.match(r.text, /Done since the last brief \(run 118\): 7 runs, 2 journal entries\./);
  assert.match(r.text, /- and 2 earlier \(RUNLOG\.md\)/);
  assert.deepEqual(r.read, ['L1.P02', 'L3.P03', 'L4.P01']);
  const none = run({ now: NOW, since: { run: 125, journal: 'J325' }, runs, journal });
  assert.match(none.text, /Done since the last brief: nothing new on the run log\./);
  assert.match(none.text, /no node was touched since the last brief/);
});

test('the next step: a late answer first, then a due reminder, then the oldest held question, then the loop', () => {
  const held = [{ text: 'dex-sprint: round 2', parked: '2026-12-01T21:00:00Z' }, { text: 'dex-grill #117: reach', parked: '2026-11-24T08:00:00Z' }];
  const ans = run({ now: NOW, events: [{ kind: 'timer', text: 'dex-loop: check the form' }, { kind: 'answer', text: 'owner answered on #115: yes' }], held });
  assert.match(ans.next, /^record the late answer/);
  assert.match(ans.text, /Arrived: 1 answer, 1 reminder due\./);
  assert.match(run({ now: NOW, events: [{ kind: 'timer', text: 'dex-loop: check the form' }], held }).next, /^the reminder that came due/);
  const h = run({ now: NOW, held });
  assert.match(h.next, /^ask the oldest held question again: dex-grill #117: reach/);
  assert.match(h.text, /Waiting for you: 2 held questions, oldest first\.\n- dex-grill #117: reach\n- dex-sprint: round 2/);
  assert.match(run({ now: NOW }).next, /owner-update/);
});

test('restore point: uncommitted changes and the last commit; a commit always needs a yes', () => {
  const r = run({ now: NOW, git: { uncommitted: 24, lastCommit: '2026-12-01T18:09:35Z' } });
  assert.match(r.text, /Restore point: 24 changes not committed; last commit 2026-12-01\. A local commit needs a yes\./);
  assert.match(run({ now: NOW, git: { uncommitted: 0, lastCommit: null } }).text, /Restore point: everything committed, and no commit yet\./);
  assert.doesNotMatch(run({ now: NOW }).text, /Restore point/);
});

test('the reported row records the last run and journal entry, so the next brief starts there', () => {
  const r = run({ now: NOW, runs, journal });
  assert.deepEqual(r.row, { date: '2026-12-01', time: '19:00', channel: 'session', kind: 'brief', key: 'brief:2026-12-01T19:00:00.000Z', what: 'run 125, J325' });
});

test('no flattery: the brief carries no praise words the receipts cannot back', () => {
  const r = run({ now: NOW, runs, journal, events: [{ kind: 'answer', text: 'x' }], held: [{ text: 'y' }] });
  assert.doesNotMatch(r.text, /\b(great|amazing|incredible|excellent|well done|brilliant|fantastic)\b/i);
});
