// The night run. Reconstruct the dispatch from the player's orders. No stored scores.
import type { Relay, Service } from '../contract.ts';
import { service } from '../../skyline/network/model.ts';
import { advance, initial, routeBlock, sum } from '../../skyline/control/model.ts';
import type { Route, Shift, State as Fleet } from '../../skyline/control/model.ts';
import { simulate } from '../../skyline/service.ts';

export type Input = Relay;
export const pairs = ['ira', 'rue', 'jun', 'lio'] as const;
export type Pair = (typeof pairs)[number];
export const named = ['Ira', 'Bea', 'Rue', 'Oren', 'Jun', 'Sol', 'Fen', 'Lio'];
export const names: Record<Pair, string> = {
  ira: 'Ira and Bea',
  rue: 'Rue and Oren',
  jun: 'Jun and Sol',
  lio: 'Lio and Fen',
};
export const byLift = (p: Pair) => p === 'jun' || p === 'lio';
const feeder = service('p', { express: true, phase: 0 });
export const leg = feeder.duration * 60;
export const readyAt = [leg + 60, leg + 120];
export const staff = ['twin', 'near', 'far', 'stamp'] as const;
export type Job = (typeof staff)[number];
export type Order =
  Pair | 'launch' | 'loop' | 'bridge' | 'wait' | Job | 'hold0' | 'hold10' | 'hold20' | 'run';
export type State = { orders: Order[] };
export const fresh = (_input: Input): State => ({ orders: [] });
export const limit = 36;
export const stamp = (s: number) =>
  '20:' + String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(Math.floor(s % 60)).padStart(2, '0');
export const lagCost = ({ backup, lag }: Input) => (backup ? 0 : Math.max(0, lag - 4));
export const cabin = (p: Pair, first: Pair[]) => (first.includes(p) ? 0 : 1);
export const boat = (n: number) => 600 + n;
const shift: Shift = {
  hour: 20,
  title: 'Night crossing',
  duration: 15,
  sets: 2,
  permits: 1,
  closed: [4, 6],
  goal: 16,
  principle: 'Handoff',
  assignment: 'Eight aboard, eight neighbours at Pier 9 by 20:09.',
  lesson: 'Balance the two platforms.',
  question: 'Which route ran out of margin?',
  waves: [
    { side: 'North', at: 3, count: 8, due: 9, ferry: false },
    ...readyAt.map((t) => ({ side: 'North' as const, at: t / 60, count: 4, due: 9, ferry: true })),
  ],
};
type Phase = 'pine' | 'quay' | 'pier' | 'report';
export type Desk = { phase: Phase; first: Pair[]; fleet: Fleet; jobs: Job[]; hold: number; now: number };
function start(): Desk {
  let fleet = initial(shift);
  while (fleet.time < readyAt[0] / 60) fleet = advance(shift, fleet, null);
  return { phase: 'pine', first: [], fleet, hold: 0, jobs: [], now: 0 };
}
export const waiting = (d: Desk) => sum(d.fleet.queue);
export function blocked(d: Desk, route: Route) {
  const f = d.fleet;
  if (route === 'Bridge' && f.time < 6) return 'Opens 20:06';
  if (route === 'Loop' && !f.permits) return 'Permit spent';
  if (!waiting(d)) return 'Await train';
  if (f.free[route] > f.time) return 'In use';
  return routeBlock(shift, f, route);
}
export function allowed(d: Desk): Order[] {
  if (d.phase === 'pine') return [...pairs, ...(d.first.length === 2 ? ['launch' as const] : [])];
  if (d.phase === 'quay') {
    const cmds: Order[] = [];
    if (!blocked(d, 'Loop')) cmds.push('loop');
    if (!blocked(d, 'Bridge')) cmds.push('bridge');
    // The last dispatch window is 20:08. There is always a legal route at 20:08:
    // a first bridge trip must have left the loop permit unused.
    if (d.fleet.time < 8) cmds.push('wait');
    return cmds;
  }
  if (d.phase === 'pier')
    return [
      ...staff.filter((k) => d.jobs.length < 2 || d.jobs.includes(k)),
      ...(['hold0', 'hold10', 'hold20'] as const).filter((k) => Number(k.slice(4)) !== d.hold),
      'run',
    ];
  return [];
}
function apply(d: Desk, a: Order): Desk {
  if (!allowed(d).includes(a)) throw Error('Order unavailable');
  if (d.phase === 'pine') {
    if (a === 'launch') return { ...d, phase: 'quay', now: readyAt[0] };
    const p = a as Pair;
    return { ...d, first: d.first.includes(p) ? d.first.filter((k) => k !== p) : [...d.first.slice(-1), p] };
  }
  if (d.phase === 'quay') {
    const f = advance(
      shift,
      d.fleet,
      a === 'wait' ? null : { side: 'North', priority: false, route: a === 'loop' ? 'Loop' : 'Bridge' },
    );
    const all = f.rides.length === 2;
    return { ...d, fleet: f, phase: all ? 'pier' : 'quay', now: all ? d.fleet.time * 60 : f.time * 60 };
  }
  if (a === 'run') return { ...d, phase: 'report', now: boat(d.hold) };
  if (a.startsWith('hold')) return { ...d, hold: Number(a.slice(4)) };
  const job = a as Job;
  return { ...d, jobs: d.jobs.includes(job) ? d.jobs.filter((k) => k !== job) : [...d.jobs, job] };
}
export function desk(state: State): Desk {
  if (!state || !Array.isArray(state.orders) || state.orders.length > limit)
    throw Error('Invalid night timetable');
  let d = start();
  for (const a of state.orders) d = apply(d, a);
  return d;
}
export function valid(v: unknown, input: Input): v is State {
  try {
    if (
      !v ||
      typeof v !== 'object' ||
      Array.isArray(v) ||
      Object.keys(v).length !== 1 ||
      typeof input.backup !== 'boolean' ||
      !Number.isInteger(input.lag) ||
      input.lag < 1 ||
      input.lag > 12
    )
      return false;
    desk(v as State);
    return true;
  } catch {
    return false;
  }
}
// Before committing a run, keep the order history short even after many changes of mind.
// Coalescing discards only superseded edits, never a dispatch or a test.
export function step(s: State, order: Order): State {
  const d = desk(s);
  const next = apply(d, order);
  if (s.orders.length < limit - 1) return { orders: [...s.orders, order] };
  return {
    orders: [
      ...next.first,
      ...(next.phase === 'pine' ? [] : ['launch' as const]),
      ...s.orders.filter((k) => k === 'bridge' || k === 'loop' || k === 'wait'),
      ...(order === 'bridge' || order === 'loop' || order === 'wait' ? [order] : []),
      ...next.jobs,
      ...(next.hold ? [('hold' + next.hold) as Order] : []),
      ...(next.phase === 'report' ? ['run' as const] : []),
    ],
  };
}
export function rewind(s: State, to: 'pine' | 'quay' | 'pier' | 'undo'): State {
  if (to === 'undo') return { orders: s.orders.slice(0, -1) };
  if (to === 'pine') return { orders: [] };
  if (to === 'pier')
    return {
      orders: s.orders.slice(0, s.orders.indexOf('run') < 0 ? s.orders.length : s.orders.indexOf('run')),
    };
  return { orders: s.orders.slice(0, s.orders.indexOf('launch') + 1) };
}
export type Trip = {
  id: Pair;
  train: number;
  route: Route;
  land: number;
  gate: number;
  start: number;
  ready: number;
  aboard: boolean;
  walk: number;
  queue: number;
  lift: boolean;
};
export function project(d: Desk, input: Input) {
  if (d.fleet.rides.length !== 2) throw Error('Missing shuttle');
  const ticket = d.jobs.includes('stamp') ? 0 : lagCost(input);
  const departure = boat(d.hold);
  // Reuse the Quay walking time and cabin model. Step-free pairs use shared dispatch,
  // including a 24 s separation when one cabin has to serve both.
  const base = simulate(1, { early: 0, hold: 0, route: d.jobs.includes('twin') ? 2 : 0 }, 'concert');
  const spacing = base.parties[2].ready! - base.parties[1].ready!;
  let lastLift = 0,
    lastStairs = 0;
  const groups: Trip[] = pairs.map((id) => {
    const train = cabin(id, d.first);
    const ride = d.fleet.rides[train];
    const land = ride.arrive * 60;
    const walk =
      base.arrival +
      (ride.route === 'Loop' ? 0 : 6) -
      (d.jobs.includes(ride.route === 'Loop' ? 'near' : 'far') ? 10 : 0);
    const gate = land + walk + ticket;
    const lift = byLift(id);
    // Each group carries one half of a linked lantern. The lead pair guides its tail
    // down that route. The two lanterns move independently.
    const start = Math.max(gate, lift ? lastLift + spacing : lastStairs);
    if (lift) lastLift = start;
    else lastStairs = start;
    const ready = start + base.parties[lift ? 1 : 0].duration;
    return {
      id,
      train,
      route: ride.route,
      land,
      walk,
      gate,
      start,
      ready,
      lift,
      queue: start - gate,
      aboard: ready <= departure,
    };
  });
  const times = groups.flatMap((t) => [t.ready, t.ready]);
  const last = Math.max(...times),
    margin = departure - last;
  const neighbours = d.fleet.rides[0].arrive <= 9;
  const bus = d.hold <= 10;
  const aboard = times.filter((t) => t <= departure).length;
  const pass = margin >= 0 && neighbours && bus;
  return { groups, times, ticket, departure, margin, last, neighbours, bus, aboard, pass };
}
export type Report = ReturnType<typeof project>;
export function result(state: State, input: Input): Service | null {
  if (!valid(state, input)) return null;
  const d = desk(state);
  if (d.phase !== 'report') return null;
  const r = project(d, input);
  return r.pass ? { times: r.times, bus: r.bus, departure: r.departure } : null;
}
