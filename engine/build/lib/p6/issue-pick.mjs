// node: L4.E03
// input: { issues: [{ id: string, status: string, blocked_by?: string[] | string, order?: number, lineOk?: boolean }] }

// The instance issues folder (M1 #120): a vault with no tracker keeps its issues in 05_actions/issues/, one file per
// issue with a DEX838 line. This picks the next issue a loop can work: open or proposed, its line parses, and every
// issue it is blocked by is done. An unknown blocker counts as not done, so nothing starts early.
// Pure: the vault tool reads the files and checks each line; this only decides.

const STATUSES = ['proposed', 'open', 'doing', 'done', 'parked', 'dropped'];
const WORKABLE = ['open', 'proposed'];
const ID = /^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/;

export function blockers(value) {
  if (Array.isArray(value)) return value.map((x) => String(x).trim()).filter(Boolean);
  if (typeof value !== 'string') return [];
  const s = value.trim().replace(/^\[|\]$/g, '');
  return s && s !== '-' ? s.split(',').map((x) => x.trim()).filter(Boolean) : [];
}

export function run(input) {
  const trace = { node: 'L4.E03', steps: [] };
  if (!input || typeof input !== 'object' || Array.isArray(input)) return { ok: false, error: 'input must be an object' };
  if (!Array.isArray(input.issues)) return { ok: false, error: 'issues must be an array' };
  const skipped = [];
  const usable = [];
  for (const it of input.issues) {
    if (!it || typeof it !== 'object' || typeof it.id !== 'string' || !ID.test(it.id)) { skipped.push({ id: it && it.id, why: 'no usable id' }); continue; }
    const status = String(it.status || '').toLowerCase().split(/[\s:;,(]/)[0];
    if (!STATUSES.includes(status)) { skipped.push({ id: it.id, why: `status must start with ${STATUSES.join(', ')}` }); continue; }
    if (it.lineOk === false) { skipped.push({ id: it.id, why: 'its DEX838 line does not parse' }); continue; }
    const order = Number.isFinite(it.order) ? it.order : Number.POSITIVE_INFINITY;
    usable.push({ id: it.id, status, by: blockers(it.blocked_by), order });
  }
  const statusOf = new Map(usable.map((x) => [x.id, x.status]));
  const workable = [];
  const blocked = [];
  for (const x of usable) {
    if (!WORKABLE.includes(x.status)) continue;
    const waiting = x.by.filter((b) => statusOf.get(b) !== 'done');
    if (waiting.length) blocked.push({ id: x.id, by: waiting });
    else workable.push(x);
  }
  workable.sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));
  trace.steps.push(`${usable.length} usable, ${workable.length} workable, ${blocked.length} blocked, ${skipped.length} skipped`);
  return {
    ok: true,
    next: workable.length ? workable[0].id : null,
    workable: workable.map((x) => x.id),
    blocked,
    skipped,
    trace,
  };
}
