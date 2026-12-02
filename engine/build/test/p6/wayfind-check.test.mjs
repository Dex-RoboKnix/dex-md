import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { run, ROUTES } from '../../lib/p6/wayfind-check.mjs';

const BLOCK = `# Node L4.E03

## Answer
Something.

## Wayfind (#120, 2026-12-02)
### Destination
- dex.md 0.13 released on the owner's yes. [DOCUMENT, #120]
### Open decisions
- Is one phase per skill right? (route: dex-grill) [UNSURE]
- Relabel wayfinder:* to route:* (route: task) [MODEL]
- Build the parent pointer as a throwaway first (route: dex-prototype) [MODEL]
### Fog
- What "too big for one spec" means as a number. [UNSURE]
### Out of scope
- 1.0 (#80). [DOCUMENT]

## Agent reading
-
`;

test('a full block is valid, and its routed decisions are listed', () => {
  const r = run({ text: BLOCK });
  assert.equal(r.ok, true, r.error);
  assert.equal(r.valid, true, r.problems.join('; '));
  assert.deepEqual(r.decisions.map((d) => d.route), ['dex-grill', 'task', 'dex-prototype']);
  assert.equal(r.decisions[0].text, 'Is one phase per skill right? [UNSURE]');
});

test('a missing part is a problem', () => {
  const r = run({ text: BLOCK.replace(/### Fog\n[^\n]*\n/, '') });
  assert.equal(r.valid, false);
  assert.ok(r.problems.some((p) => /missing "### Fog"/.test(p)), r.problems.join('; '));
});

test('an unknown route, and a decision with no route, are problems', () => {
  const bad = run({ text: BLOCK.replace('(route: task)', '(route: wayfinder)') });
  assert.equal(bad.valid, false);
  assert.ok(bad.problems.some((p) => /unknown route "wayfinder"/.test(p)));
  const none = run({ text: BLOCK.replace(' (route: dex-grill)', '') });
  assert.ok(none.problems.some((p) => /no "\(route: \.\.\.\)"/.test(p)));
});

test('every item needs a tag; an empty part needs "None." with a tag', () => {
  const untagged = run({ text: BLOCK.replace("- 1.0 (#80). [DOCUMENT]", '- 1.0 (#80).') });
  assert.ok(untagged.problems.some((p) => /Out of scope: an item has no tag/.test(p)));
  const empty = run({ text: BLOCK.replace(/(### Fog\n)[^\n]*\n/, '$1') });
  assert.ok(empty.problems.some((p) => /"### Fog" is empty/.test(p)));
  const noneOk = run({ text: BLOCK.replace(/(### Open decisions\n)(?:- [^\n]*\n)+/, '$1- None. [MODEL]\n') });
  assert.equal(noneOk.valid, true, noneOk.problems.join('; '));
});

test('no Wayfind heading, an unknown part, a repeated part; CRLF reads the same', () => {
  assert.deepEqual(run({ text: '# Just a node\n' }).problems, ['no "## Wayfind" heading']);
  assert.ok(run({ text: BLOCK.replace('### Fog', '### Weather') }).problems.some((p) => /unknown part "### Weather"/.test(p)));
  assert.ok(run({ text: BLOCK.replace('### Out of scope', '### Fog') }).problems.some((p) => /appears twice/.test(p)));
  assert.equal(run({ text: BLOCK.replace(/\n/g, '\r\n') }).valid, true);
});

test('the routes are the dex routes plus dex-prototype, never a wayfinder label', () => {
  assert.deepEqual(ROUTES, ['dex-grill', 'task', 'research', 'dex-prototype', 'dex-spec']);
});

test('junk input returns ok:false and never throws; the input is not changed', () => {
  for (const bad of [null, undefined, 1, 'x', [], {}, { text: '' }, { text: 7 }]) assert.equal(run(bad).ok, false, JSON.stringify(bad));
  const input = { text: BLOCK };
  run(input);
  assert.equal(input.text, BLOCK);
  assert.deepEqual(run({ text: BLOCK }), run({ text: BLOCK }));
});
