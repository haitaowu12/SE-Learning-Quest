import { contracts, links, spend, testPlan } from './model.ts';
import type { Contract, Plan } from './model.ts';
export type Job = { plan: Plan; tested: boolean; previous?: Plan; signed?: Plan };
export type Book = { v: 1; index: number; jobs: Job[] };
export function fresh(): Book {
  return { v: 1, index: 0, jobs: contracts.map((c) => ({ plan: c.start, tested: false })) };
}
export function valid(c: Contract, p: Plan) {
  if (
    !p ||
    typeof p !== 'object' ||
    Array.isArray(p) ||
    Object.keys(p).some((k) => !c.available.some((id) => id === k))
  )
    return false;
  return (
    links.every((k) => {
      const x = p[k];
      return (
        x === undefined ||
        (x !== null &&
          typeof x.express === 'boolean' &&
          Number.isInteger(x.phase) &&
          x.phase >= 0 &&
          x.phase < (x.express ? 4 : 6))
      );
    }) && spend(p) <= c.budget
  );
}
function copy(c: Contract, p: Plan) {
  if (!valid(c, p)) throw Error('Invalid line');
  return Object.fromEntries(
    c.available.filter((k) => p[k]).map((k) => [k, { phase: p[k]!.phase, express: p[k]!.express }]),
  );
}
export function readBook(text: string): Book {
  const raw: Book = JSON.parse(text);
  if (
    raw?.v !== 1 ||
    !Number.isInteger(raw.index) ||
    !contracts[raw.index] ||
    !Array.isArray(raw.jobs) ||
    raw.jobs.length !== contracts.length
  )
    throw Error('Invalid log');
  const jobs = contracts.map((c, i) => {
    const j = raw.jobs[i];
    const plan = copy(c, j.plan);
    const signed = j.signed === undefined ? undefined : copy(c, j.signed);
    if (signed && !testPlan(c, signed).every((r) => r.passed)) throw Error('Incomplete qualification');
    return {
      plan,
      signed,
      tested: j.tested === true,
      previous: j.previous === undefined ? undefined : copy(c, j.previous),
    };
  });
  return { v: 1, index: raw.index, jobs };
}
export function identical(a: Plan, b: Plan) {
  return links.every((k) => a[k]?.phase === b[k]?.phase && a[k]?.express === b[k]?.express);
}
export function edit(j: Job, p: Plan, c: Contract): Job {
  if (!valid(c, p) || identical(j.plan, p)) return j;
  return { ...j, plan: p, tested: false, previous: j.tested ? j.plan : j.previous };
}
export function approve(j: Job, c: Contract): Job {
  if (!j.tested || !valid(c, j.plan) || !testPlan(c, j.plan).every((r) => r.passed)) return j;
  return { ...j, signed: j.plan };
}
export function key() {
  return 'skyline.sound-lines.v1:' + location.pathname.replace(/\/$/, '');
}
let volatile: { book: Book; notice: string; raw: string | null } | undefined;
export function load() {
  if (volatile) return volatile;
  let raw = null;
  try {
    raw = localStorage.getItem(key());
    return { raw, book: raw === null ? fresh() : readBook(raw), notice: '' };
  } catch {
    return {
      raw,
      book: fresh(),
      notice:
        raw !== null
          ? 'Stored log unreadable. Original preserved. Changes last until reload.'
          : 'Storage unavailable. Changes last until reload.',
    };
  }
}
export function persist(book: Book, raw: string | null, notice: string) {
  try {
    if (!notice && localStorage.getItem(key()) !== raw)
      notice = 'Another tab changed this network. Edits last until reload.';
    if (!notice) {
      const text = JSON.stringify(book);
      localStorage.setItem(key(), text);
      raw = text;
    }
  } catch {
    notice = 'Storage unavailable. Changes last until reload.';
  }
  if (notice) volatile = { book, raw, notice };
  return { book, raw, notice };
}
export function networkCount() {
  return load().book.jobs.filter((j) => j.signed).length;
}
