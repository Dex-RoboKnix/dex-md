import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { run, blockers } from '../../lib/p6/issue-pick.mjs';

const I = (id, over = {}) => ({ id, status: 'open', lineOk: true, ...over });

test('two issues, one blocked by the other: the unblocked one is next', () => {
  const r = run({ issues: [I('I002', { blocked_by: 'I001' }), I('I001')] });
  assert.equal(r.ok, true, r.error);
  assert.equal(r.next, 'I001');
  assert.deepEqual(r.blocked, [{ id: 'I002', by: ['I001'] }]);
});

test('once the blocker is done, the blocked issue becomes next', () => {
  const r = run({ issues: [I('I001', { status: 'done' }), I('I002', { blocked_by: ['I001'] })] });
  assert.equal(r.next, 'I002');
  assert.deepEqual(r.blocked, []);
});

test('an unknown blocker counts as not done, so nothing starts early', () => {
  const r = run({ issues: [I('I001', { blocked_by: '[I999]' })] });
  assert.equal(r.next, null);
  assert.deepEqual(r.blocked, [{ id: 'I001', by: ['I999'] }]);
});

test('order wins over id; done, parked, doing and dropped issues are never next', () => {
  const r = run({ issues: [I('A', { order: 2 }), I('B', { order: 1 }), I('C', { status: 'doing' }), I('D', { status: 'parked' }), I('E', { status: 'dropped' })] });
  assert.equal(r.next, 'B');
  assert.deepEqual(r.workable, ['B', 'A']);
});

test('an issue whose DEX838 line does not parse, or whose status is unreadable, is skipped with the reason', () => {
  const r = run({ issues: [I('I001', { lineOk: false }), I('I002', { status: 'PARTLY DONE' }), I('I003')] });
  assert.equal(r.next, 'I003');
  assert.deepEqual(r.skipped.map((s) => s.id), ['I001', 'I002']);
  assert.match(r.skipped[0].why, /does not parse/);
  assert.match(r.skipped[1].why, /status must start with/);
});

test('blockers reads a list, a [a, b] string, a plain comma string and a dash', () => {
  assert.deepEqual(blockers(['I001', ' I002 ']), ['I001', 'I002']);
  assert.deepEqual(blockers('[I001, I002]'), ['I001', 'I002']);
  assert.deepEqual(blockers('I001,I002'), ['I001', 'I002']);
  assert.deepEqual(blockers('-'), []);
  assert.deepEqual(blockers(undefined), []);
});

test('junk input returns ok:false and never throws', () => {
  for (const bad of [null, undefined, 42, 'x', [], {}, { issues: 'no' }]) {
    const r = run(bad);
    assert.equal(r.ok, false, JSON.stringify(bad));
    assert.ok(r.error);
  }
  const r = run({ issues: [null, 7, { id: '' }, { id: 'ok', status: 'open' }] });
  assert.equal(r.ok, true);
  assert.equal(r.next, 'ok');
  assert.equal(r.skipped.length, 3);
});

test('pure: the input is not changed and the same input gives the same output', () => {
  const input = { issues: [I('I002', { blocked_by: 'I001' }), I('I001')] };
  const copy = JSON.parse(JSON.stringify(input));
  assert.deepEqual(run(input), run(input));
  assert.deepEqual(input, copy);
});
