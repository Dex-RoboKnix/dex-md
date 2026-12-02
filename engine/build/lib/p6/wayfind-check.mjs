// node: L4.E03
// input: { text: string }

// The wayfind step (M1 #120, #126) sits between dex-grill and dex-spec. It writes one block into a node, as a
// proposal applied on the owner's yes:
//   ## Wayfind (#<issue>, <date>)
//   ### Destination      where the work ends up, in a line or two
//   ### Open decisions   each "- <decision> (route: <route>)": dex-grill, task, research, dex-prototype or dex-spec
//   ### Fog              what is known to exist but is not specified yet
//   ### Out of scope     what this work will not do
// Every item is tagged DOCUMENT, CITED, MODEL or UNSURE. A part with nothing in it says "None." with a tag.
// Pure: this checks the text it is given and says what is wrong; it never writes.

export const ROUTES = ['dex-grill', 'task', 'research', 'dex-prototype', 'dex-spec'];
export const PARTS = ['Destination', 'Open decisions', 'Fog', 'Out of scope'];
const TAG = /\b(DOCUMENT|CITED|MODEL|UNSURE)\b/;

export function run(input) {
  const trace = { node: 'L4.E03', steps: [] };
  if (!input || typeof input !== 'object' || Array.isArray(input)) return { ok: false, error: 'input must be an object' };
  if (typeof input.text !== 'string' || !input.text.trim()) return { ok: false, error: 'text must be a non-empty string' };
  const lines = input.text.replace(/\r\n/g, '\n').split('\n');
  const start = lines.findIndex((l) => /^##\s+Wayfind\b/.test(l));
  const problems = [];
  if (start < 0) return { ok: true, valid: false, problems: ['no "## Wayfind" heading'], decisions: [], trace };
  // the block runs to the next level-2 heading
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) if (/^##\s/.test(lines[i]) && !/^###/.test(lines[i])) { end = i; break; }
  const parts = {};
  let cur = null;
  for (const l of lines.slice(start + 1, end)) {
    const h = /^###\s+(.+?)\s*$/.exec(l);
    if (h) { cur = h[1]; if (cur in parts) problems.push(`"### ${cur}" appears twice`); parts[cur] = []; continue; }
    if (cur && l.trim()) parts[cur].push(l.trim());
  }
  for (const k of Object.keys(parts)) if (!PARTS.includes(k)) problems.push(`unknown part "### ${k}" (parts: ${PARTS.join(', ')})`);
  const decisions = [];
  for (const p of PARTS) {
    if (!(p in parts)) { problems.push(`missing "### ${p}"`); continue; }
    const items = parts[p];
    if (!items.length) { problems.push(`"### ${p}" is empty: write the items, or "None." with a tag`); continue; }
    for (const it of items) {
      if (!TAG.test(it)) problems.push(`${p}: an item has no tag (DOCUMENT, CITED, MODEL or UNSURE): "${it.slice(0, 50)}"`);
      if (p !== 'Open decisions' || /^none\b/i.test(it.replace(/^[-*]\s*/, ''))) continue;
      const r = /\(route:\s*([a-z-]+)\)/.exec(it);
      if (!r) problems.push(`Open decisions: no "(route: ...)" on "${it.slice(0, 50)}"`);
      else if (!ROUTES.includes(r[1])) problems.push(`Open decisions: unknown route "${r[1]}" (routes: ${ROUTES.join(', ')})`);
      else decisions.push({ text: it.replace(/^[-*]\s*/, '').replace(/\s*\(route:[^)]*\)/, '').trim(), route: r[1] });
    }
  }
  trace.steps.push(`${Object.keys(parts).length} parts, ${decisions.length} routed decisions, ${problems.length} problems`);
  return { ok: true, valid: problems.length === 0, problems, decisions, trace };
}
