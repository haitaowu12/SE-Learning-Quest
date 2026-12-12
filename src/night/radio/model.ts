// A switch opens once every four seconds. All distances and link times are exercise values.
import type { Salvage, Relay } from '../contract.ts';
export type Input = Salvage;
export const stations = {
  A: [215, 129, 'mast'],
  B: [500, 79, 'mast'],
  C: [785, 129, 'mast'],
  D: [351, 222, 'tower'],
  E: [649, 222, 'tower'],
  F: [184, 512, 'float'],
  G: [816, 512, 'float'],
  H: [350, 563, 'mast'],
  I: [650, 563, 'mast'],
  J: [500, 466, 'float'],
} as const;
export type Site = keyof typeof stations;
export type Target = Site | 'Drift';
export type Point = Target | 'Pier';
export type Test = 'clear' | 'squall' | 'cut';
export type State = { lines: [Target[], Target[]]; slots: Partial<Record<Site, number>>; tested: Test[] };
export const fresh = (_input: Input): State => ({ lines: [[], []], slots: {}, tested: [] });
export const sites = Object.keys(stations) as Site[];
export const terrain = {
  mast: { name: 'Mast', cost: 1, delay: 2 },
  tower: { name: 'Tower', cost: 2, delay: 1 },
  float: { name: 'Float', cost: 1, delay: 1 },
};
export const describe = (id: Site) => terrain[stations[id][2]];
export const pos = (id: Point): [number, number] =>
  id === 'Pier' ? [81, 326] : id === 'Drift' ? [919, 326] : [stations[id][0], stations[id][1]];
const isSite = (s: unknown): s is Site => sites.includes(s as Site);
export const openSites = (s: State) => s.lines.flat().filter(isSite);
export const spent = (s: State) => openSites(s).reduce((sum, id) => sum + describe(id).cost, 0);
export const cells = (i: Input) => (i.spare ? 6 : 5);
export const ready = (s: State) =>
  s.lines[0].at(-1) === 'Drift' && (!s.lines[1].length || s.lines[1].at(-1) === 'Drift');
export const rocks = [
  [500, 341, 96],
  [337, 346, 42],
  [663, 346, 42],
] as const;
export const reach = 365;
export function barrier(a: Point, b: Point) {
  const [x, y] = pos(a),
    [u, v] = pos(b);
  const length = Math.hypot(x - u, y - v);
  if (length > reach) return 'Out of range. Use a nearer relay.';
  if (length === 0) return 'Choose a different site.';
  for (const [cx, cy, r] of rocks) {
    const k = Math.min(1, Math.max(0, ((cx - x) * (u - x) + (cy - y) * (v - y)) / (length * length)));
    if (Math.hypot(x + k * (u - x) - cx, y + k * (v - y) - cy) < r)
      return 'A headland blocks this hop. Bend the line around the cliffs.';
  }
  return null;
}
type Channel = 0 | 1;
export function stop(s: State, i: Input, c: Channel, id: Target) {
  const line = s.lines[c];
  if (line.at(-1) === 'Drift') return 'Line complete. Undo a hop to change its route.';
  if (id !== 'Drift' && openSites(s).includes(id))
    return 'Use a separate relay on each line. A shared relay could silence both.';
  if (id !== 'Drift' && spent(s) + describe(id).cost > cells(i))
    return 'Out of cells. Towers need two. Remove a hop or change routes.';
  return barrier(line.at(-1) ?? 'Pier', id);
}
export function add(s: State, i: Input, c: Channel, id: Target): State {
  if (stop(s, i, c, id)) return s;
  const lines: [Target[], Target[]] = [...s.lines];
  lines[c] = [...lines[c], id];
  return { ...s, lines, tested: [] };
}
export function shorten(s: State, c: Channel, keep = s.lines[c].length - 1): State {
  if (keep < 0 || keep >= s.lines[c].length) return s;
  const lines: [Target[], Target[]] = [...s.lines];
  lines[c] = lines[c].slice(0, keep);
  const slots = { ...s.slots };
  for (const id of s.lines[c].slice(keep)) if (id !== 'Drift') delete slots[id];
  return { lines, slots, tested: [] };
}
export function tune(s: State, id: Site, n: number): State {
  if (!openSites(s).includes(id) || !Number.isInteger(n) || n < 0 || n > 3 || (s.slots[id] ?? 0) === n)
    return s;
  return { ...s, slots: { ...s.slots, [id]: n }, tested: [] };
}
type Hop = { from: Site | 'Pier'; to: Target; arrive: number; send: number; end: number; wait: number };
export type Trace = { hops: Hop[]; failed?: Site; retry: number; lag: number | null };
export function trace(s: State, i: Input, c: Channel, storm: boolean, cut?: Site): Trace {
  const line = s.lines[c];
  const exposed = line.find((id): id is Site => id !== 'Drift' && stations[id][2] === 'float');
  const retry = storm && exposed && i.buffer ? 4 : 0;
  const hops: Hop[] = [];
  let at = retry;
  for (const [idx, to] of line.entries()) {
    const from = idx === 0 ? 'Pier' : (line[idx - 1] as Site);
    const wait = from === 'Pier' ? 0 : ((s.slots[from] ?? 0) - (at % 4) + 4) % 4;
    const end = at + wait + (from === 'Pier' ? 1 : describe(from).delay);
    hops.push({ from, to, arrive: at, send: at + wait, end, wait });
    at = end;
    if (to === cut || (storm && !i.buffer && to === exposed))
      return { hops, retry, lag: null, failed: to as Site };
  }
  return { hops, retry, lag: line.at(-1) === 'Drift' ? at : null };
}
export function probe(s: State, i: Input, test: Test, cut?: Site) {
  const reports = ([0, 1] as const).map((c) => trace(s, i, c, test !== 'clear', cut));
  const lags = reports.map((t) => t.lag).filter((v): v is number => v !== null);
  const lag = lags.length ? Math.min(...lags) : null;
  const limit = test === 'clear' ? 8 : 12;
  return { reports, cut, lag, limit, pass: ready(s) && lag !== null && lag <= limit };
}
export function outage(s: State, i: Input) {
  return openSites(s)
    .map((id) => probe(s, i, 'cut', id))
    .sort((a, b) => (b.lag ?? Infinity) - (a.lag ?? Infinity));
}
export const trial = (s: State, i: Input, t: Test) =>
  t === 'cut' ? (outage(s, i)[0] ?? probe(s, i, t)) : probe(s, i, t);
export function record(s: State, i: Input, t: Test): State {
  if (!ready(s) || s.tested.includes(t)) return s;
  const prev = t === 'clear' ? null : t === 'squall' ? 'clear' : 'squall';
  if (prev && (!s.tested.includes(prev) || !trial(s, i, prev).pass)) return s;
  return { ...s, tested: [...s.tested, t] };
}
// Reconstruct the chain, money, timing and trial prerequisites from the save.
export function valid(value: unknown, i: Input): value is State {
  const v = value as State;
  if (
    !v ||
    !Array.isArray(v.lines) ||
    v.lines.length !== 2 ||
    !v.slots ||
    typeof v.slots !== 'object' ||
    Array.isArray(v.slots) ||
    !Array.isArray(v.tested) ||
    v.tested.length > 3
  )
    return false;
  let s = fresh(i);
  for (const c of [0, 1] as const) {
    if (!Array.isArray(v.lines[c]) || v.lines[c].length > cells(i) + 1) return false;
    for (const id of v.lines[c]) {
      if ((!isSite(id) && id !== 'Drift') || stop(s, i, c, id)) return false;
      s = add(s, i, c, id);
    }
  }
  for (const [id, n] of Object.entries(v.slots)) {
    if (!isSite(id) || !openSites(s).includes(id) || !Number.isInteger(n) || n < 0 || n > 3) return false;
    s = tune(s, id, n);
  }
  for (const [idx, t] of v.tested.entries()) {
    if (t !== ['clear', 'squall', 'cut'][idx]) return false;
    s = record(s, i, t);
  }
  return s.tested.length === v.tested.length;
}
export function result(s: State, i: Input): Relay | null {
  if (!valid(s, i) || !s.tested.includes('squall')) return null;
  const normal = probe(s, i, 'clear'),
    storm = probe(s, i, 'squall');
  if (!normal.pass || !storm.pass) return null;
  const cut = s.tested.includes('cut') ? trial(s, i, 'cut') : null;
  return { backup: !!cut?.pass, lag: Math.max(normal.lag!, storm.lag!, cut?.pass ? cut.lag! : 0) };
}
