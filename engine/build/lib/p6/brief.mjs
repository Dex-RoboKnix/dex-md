// node: L1.hu
// input: { now: ISO8601, since?: { run: number, journal: "J123" } | null, runs: [{ n, date, summary }], journal: [{ id: "J123", date, nodes: [] }], events: [{ kind: "answer"|"timer", text }], held: [{ text, parked }], claims?: { ids: ["C001"] }, git?: { uncommitted: number, lastCommit: ISO8601|null } | null }

// The re-entry brief (issue #115 phase 5): back the human when they come back. It shows what was done since the last brief,
// each item with its receipt (a run number), then what has arrived, what is waiting, the one next step, what to read first
// and the next free ids. It uses no adjectives the receipts cannot carry, and it never claims an outcome.
// Pure: it returns the text and the reported.md row to add; the vault tool reads the vault and writes the row.

const MAX_WINS = 5;
const time = (s) => (typeof s === 'string' ? Date.parse(s) : NaN);
const num = (id, p) => (typeof id === 'string' && new RegExp(`^${p}(\\d+)$`).test(id) ? Number(id.slice(1)) : NaN);
const pad = (n, w) => String(n).padStart(w, '0');
const cell = (s, n = 110) => { const t = String(s).replace(/\s+/g, ' ').replace(/\|/g, '/').trim(); return t.length > n ? `${t.slice(0, n - 1)}…` : t; };
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export function run(input) {
  if (!input || typeof input !== 'object') return { ok: false, error: 'input must be an object' };
  const { now, runs = [], journal = [], events = [], held = [] } = input;
  if (Number.isNaN(time(now))) return { ok: false, error: 'now must be an ISO time' };
  for (const [k, v] of Object.entries({ runs, journal, events, held })) if (!Array.isArray(v)) return { ok: false, error: `${k} must be an array` };
  for (const r of runs) if (!r || !Number.isInteger(r.n) || typeof r.summary !== 'string') return { ok: false, error: 'each run needs an integer n and a summary' };
  for (const j of journal) if (!j || Number.isNaN(num(j.id, 'J'))) return { ok: false, error: 'each journal entry needs an id like J123' };
  const since = input.since && typeof input.since === 'object' ? input.since : null;
  const sinceRun = since && Number.isInteger(since.run) ? since.run : null;
  const sinceJ = since ? num(since.journal, 'J') : NaN;

  const sorted = [...runs].sort((a, b) => a.n - b.n);
  const done = sinceRun === null ? sorted.slice(-MAX_WINS) : sorted.filter((r) => r.n > sinceRun);
  const shown = done.slice(-MAX_WINS);
  // First brief: only the journal from the first shown run's date on, so an old vault is not replayed in full.
  const fromDate = shown.length ? String(shown[0].date || '') : '';
  const newJ = journal.filter((j) => (Number.isNaN(sinceJ) ? (!fromDate || String(j.date || '') >= fromDate) : num(j.id, 'J') > sinceJ));
  const touched = [...new Set(newJ.flatMap((j) => (Array.isArray(j.nodes) ? j.nodes : [])).filter((x) => typeof x === 'string' && x.trim()))].sort();
  const maxJ = journal.reduce((m, j) => Math.max(m, num(j.id, 'J')), 0);
  const claimIds = input.claims && Array.isArray(input.claims.ids) ? input.claims.ids : [];
  const maxC = claimIds.reduce((m, c) => Math.max(m, Number.isNaN(num(c, 'C')) ? 0 : num(c, 'C')), 0);
  const answers = events.filter((e) => e && e.kind === 'answer');
  const timers = events.filter((e) => e && e.kind === 'timer');
  const waiting = [...held].filter((h) => h && typeof h.text === 'string').sort((a, b) => String(a.parked || '').localeCompare(String(b.parked || '')));

  const today = new Date(time(now)).toISOString().slice(0, 10);
  const lines = [`Dex re-entry brief, ${today}.`];
  if (!done.length) lines.push('', 'Done since the last brief: nothing new on the run log.');
  else {
    lines.push('', `${sinceRun === null ? 'Done lately (first brief)' : `Done since the last brief (run ${sinceRun})`}: ${plural(done.length, 'run')}${newJ.length ? `, ${plural(newJ.length, 'journal entry', 'journal entries')}` : ''}.`);
    for (const r of shown) lines.push(`- run ${r.n}: ${cell(r.summary)}`);
    if (done.length > shown.length) lines.push(`- and ${done.length - shown.length} earlier (RUNLOG.md)`);
  }
  const arrived = [answers.length ? plural(answers.length, 'answer') : '', timers.length ? plural(timers.length, 'reminder') + ' due' : ''].filter(Boolean);
  lines.push('', `Arrived: ${arrived.length ? arrived.join(', ') : 'nothing'}.`);
  for (const e of [...answers, ...timers].slice(0, 3)) lines.push(`- ${cell(e.text)}`);
  lines.push(`Waiting for you: ${waiting.length ? `${plural(waiting.length, 'held question')}, oldest first` : 'nothing held'}.`);
  for (const h of waiting.slice(0, 3)) lines.push(`- ${cell(h.text)}`);

  let next;
  if (answers.length) next = `record the late answer (vault.mjs answer), then carry on from that question: ${cell(answers[0].text, 80)}`;
  else if (timers.length) next = `the reminder that came due: ${cell(timers[0].text, 80)}`;
  else if (waiting.length) next = `ask the oldest held question again: ${cell(waiting[0].text, 80)}`;
  else next = 'pick the next issue (dex-loop), or tell me what you have brought (owner-update)';
  lines.push('', `Next step: ${next}.`);
  lines.push(`Read first: ${touched.length ? `${touched.slice(0, 8).join(', ')}${touched.length > 8 ? ` and ${touched.length - 8} more` : ''} (touched since the last brief)` : 'the index, the slant and the rules; no node was touched since the last brief'}.`);
  const ids = [maxJ ? `J${pad(maxJ + 1, 3)}` : '', maxC ? `C${pad(maxC + 1, 3)}` : ''].filter(Boolean);
  if (ids.length) lines.push(`Next free ids: ${ids.join(', ')} (from the highest in use, not the count).`);
  const git = input.git && typeof input.git === 'object' ? input.git : null;
  if (git && Number.isInteger(git.uncommitted)) {
    const last = time(git.lastCommit);
    lines.push(`Restore point: ${git.uncommitted ? `${plural(git.uncommitted, 'change')} not committed` : 'everything committed'}${Number.isNaN(last) ? ', and no commit yet' : `; last commit ${new Date(last).toISOString().slice(0, 10)}`}${git.uncommitted ? '. A local commit needs a yes.' : '.'}`);
  }

  const lastRun = sorted.length ? sorted[sorted.length - 1].n : (sinceRun ?? 0);
  const iso = new Date(time(now)).toISOString();
  const row = { date: today, time: iso.slice(11, 16), channel: 'session', kind: 'brief', key: `brief:${iso}`, what: `run ${lastRun}${maxJ ? `, J${pad(maxJ, 3)}` : ''}` };
  return { ok: true, text: lines.join('\n'), read: touched, next, row, trace: { node: 'L1.hu', runs: done.length, journal: newJ.length, touched: touched.length, events: events.length, held: waiting.length } };
}
