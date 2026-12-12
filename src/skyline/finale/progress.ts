import { covers, equal, lawful, reference, requirement, run } from './model.ts';
import type { Plan } from './model.ts';
export type Draft = { plan: Plan; tests: number[] };
export type RecordBook = { v: 1; draft: Draft; prior?: Draft; signed?: Plan; stress?: boolean };
export const fresh = (): RecordBook => ({ v: 1, draft: { plan: reference(), tests: [] } });
export function revise(book: RecordBook, plan: Plan): RecordBook {
  if (!lawful(plan) || equal(book.draft.plan, plan)) return book;
  const tests = book.signed && equal(book.signed, plan) ? [...requirement] : [];
  return { ...book, draft: { plan, tests }, prior: book.draft.tests.length ? book.draft : book.prior };
}
export function observe(book: RecordBook, i: number): RecordBook {
  const p = book.draft.plan;
  if (i === 3) {
    if (!book.signed || !equal(book.signed, p)) return book;
    return { ...book, stress: true };
  }
  run(p, i);
  return { ...book, draft: { plan: p, tests: [...book.draft.tests.filter((t) => t !== i), i] } };
}
export function sign(book: RecordBook): RecordBook {
  return covers(book.draft.plan, book.draft.tests)
    ? { ...book, signed: book.draft.plan, stress: false }
    : book;
}
export function parse(raw: string): RecordBook {
  const book = JSON.parse(raw) as RecordBook;
  function valid(d: Draft) {
    return (
      !!d &&
      lawful(d.plan) &&
      Array.isArray(d.tests) &&
      d.tests.length <= 3 &&
      new Set(d.tests).size === d.tests.length &&
      d.tests.every((t) => [0, 1, 2].includes(t))
    );
  }
  if (
    book?.v !== 1 ||
    !valid(book.draft) ||
    (book.prior !== undefined && !valid(book.prior)) ||
    (book.signed !== undefined && !covers(book.signed, [0, 1, 2])) ||
    (book.stress !== undefined && (typeof book.stress !== 'boolean' || !book.signed))
  )
    throw Error('Invalid ticket');
  return book;
}
const scope = () => location.pathname.replace(/\/$/, '');
const key = () => 'skyline.ticket.v1:' + scope();
let volatile: { book: RecordBook; raw: string | null; warning: string } | undefined;
export function load() {
  if (volatile) return volatile;
  let raw = null;
  try {
    raw = localStorage.getItem(key());
    return { raw, book: raw === null ? fresh() : parse(raw), warning: '' };
  } catch {
    return {
      raw,
      book: fresh(),
      warning:
        raw === null
          ? 'Storage unavailable. Changes last until reload.'
          : 'Original log preserved. Changes last until reload.',
    };
  }
}
export function save(state: ReturnType<typeof load>, book: RecordBook) {
  let { raw, warning } = state;
  if (!warning)
    try {
      if (localStorage.getItem(key()) !== raw)
        warning = 'Another tab changed this log. Edits here last until reload.';
      else {
        const next = JSON.stringify(book);
        localStorage.setItem(key(), next);
        raw = next;
      }
    } catch {
      warning = 'Storage unavailable. Changes last until reload.';
    }
  const record = { raw, warning, book };
  if (warning) volatile = record;
  return record;
}
export function finaleCount() {
  return Number(!!load().book.signed);
}
