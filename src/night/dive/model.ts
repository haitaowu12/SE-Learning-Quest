import { channels, connect, connected, defaults } from '../../mbse/model.ts';
import type { Finding, Salvage } from '../contract.ts';

export type Input = Finding;
export type State = {
  eye: number;
  filter: number;
  receipt: boolean;
  buffer: boolean;
  trace: string | null;
};
export type Move = 'U' | 'R' | 'D' | 'L';
export type Order = Move | 'S' | 'C' | 'B';
export type Snapshot = {
  at: number;
  charge: number;
  brake: boolean;
  fixed: boolean;
  spare: boolean;
  radio: boolean;
  path: number[];
};
export const width = 7,
  height = 5,
  dock = 0,
  spare = 29,
  radio = 33;
export const currents = [2, 24];
export const walls = [4, 8, 13, 17, 19, 28, 31, 32, 34];
export const vectors = { U: -7, R: 1, D: 7, L: -1 };
export const moves = Object.keys(vectors) as Move[];
export const names = { U: 'up', R: 'right', D: 'down', L: 'left' };
export const gatePass = 22,
  deckPass = 10;
export const range = 54;
export const fresh = (_input: Input): State => ({
  eye: 0,
  filter: 0,
  receipt: false,
  buffer: false,
  trace: null,
});
export function blocked(input: Input, at: number) {
  return walls.includes(at) || at === (input.proof === 'deck' ? gatePass : deckPass);
}
export function rig(s: State) {
  const base = connect(defaults(), 'filter', 'helm');
  base.parts = { ...base.parts, eye: s.eye, filter: s.filter, log: +s.buffer, helm: 1 };
  const d = s.receipt ? connect(base, 'claw', 'log') : base;
  const hardware = [4, 7, 12][s.eye] + [3, 4, 7][s.filter] + (s.buffer ? 4 : 1);
  const reading = channels(d);
  const live = connected(d, 'claw', 'log');
  const error = !reading
    ? 'The sensor and tracker speak different formats. Match an image to Vision or an echo to Acoustic.'
    : !(reading & 2)
      ? 'The transmitter is buried in silt. Send an echo to a tracker that can read it.'
      : !live
        ? 'Bench pull failed. The recorder saw the position, even with the claw open. Connect the latch receipt.'
        : '';
  return { d, hardware, reading, error };
}
export const docked = (m: Snapshot) => m.at === dock && m.radio;
export function start(s: State): Snapshot {
  return {
    at: dock,
    charge: range - rig(s).hardware,
    fixed: false,
    spare: false,
    radio: false,
    brake: false,
    path: [dock],
  };
}
function step(input: Input, from: number, move: Move, brake: boolean) {
  const first = from + vectors[move];
  if (
    first < 0 ||
    first >= width * height ||
    Math.abs((first % width) - (from % width)) > 1 ||
    blocked(input, first)
  )
    return null;
  const stream = currents.includes(first);
  const at = first + Number(stream && !brake);
  return { at, cost: stream && brake ? 4 : 1, stream };
}
export const target = (m: Snapshot) =>
  m.at === spare && !m.spare ? 'cell' : m.at === radio && !m.radio ? 'transmitter' : null;
export function advance(s: State, input: Input, m: Snapshot, k: Order): Snapshot | string {
  if (docked(m)) return 'Manta is aboard with the transmitter.';
  if (m.charge < 1) return 'No charge left. Undo the last leg or try a shorter path.';
  if (k === 'B') {
    if (m.brake) return 'Brake already armed.';
    if (m.charge < 4) return 'A braked crossing needs 4 Wh. Undo a step or detour.';
    return { ...m, brake: true };
  }
  if (k === 'S' || k === 'C') {
    if (!target(m)) return 'Move onto the transmitter or the cell first.';
    if (k === 'S') {
      if (m.fixed) return 'Position locked. Close the claw to recover it.';
      if (m.at === spare && !(rig(s).reading & 1))
        return 'Echoes bounce off the rock. Refit with Both and Fusion, or leave the cell and take the transmitter.';
      return { ...m, charge: m.charge - 1, fixed: true };
    }
    if (!m.fixed) return 'No position yet. Scan here to guide the claw.';
    if (m.charge < 2) return 'Closing the claw needs 2 Wh. Undo or take a shorter route.';
    return {
      ...m,
      charge: m.charge - 2,
      fixed: false,
      spare: m.spare || m.at === spare,
      radio: m.radio || m.at === radio,
    };
  }
  if (!moves.includes(k)) return 'Unknown order.';
  const n = step(input, m.at, k, m.brake);
  if (!n) return 'No passage there. Follow the dotted waterway.';
  if (n.at === m.at) return 'The current pushes east. Arm Brake for one move against it, then thrust left.';
  if (n.cost > m.charge) return 'Not enough charge for a braked move. Undo or take a detour.';
  return { ...m, at: n.at, charge: m.charge - n.cost, brake: false, fixed: false, path: m.path.concat(n.at) };
}
// A trace is the sole authority for cargo, charge and surfacing. No saved awards.
export function replay(s: State, input: Input): Snapshot | null {
  if (typeof s.trace !== 'string' || s.trace.length > 100 || rig(s).error) return null;
  let now = start(s);
  for (const key of s.trace) {
    const n = advance(s, input, now, key as Order);
    if (typeof n === 'string') return null;
    now = n;
  }
  return now;
}
export function valid(value: unknown, input: Input): value is State {
  const s = value as State;
  return (
    !!s &&
    Object.keys(s).length === 5 &&
    [0, 1, 2].includes(s.eye) &&
    [0, 1, 2].includes(s.filter) &&
    typeof s.receipt === 'boolean' &&
    typeof s.buffer === 'boolean' &&
    (s.trace === null || !!replay(s, input))
  );
}
export function result(s: State, input: Input): Salvage | null {
  if (!valid(s, input)) return null;
  const m = replay(s, input);
  return m && docked(m) ? { spare: m.spare, buffer: s.buffer } : null;
}
export function order(s: State, input: Input, k: Order): State | string {
  const m = replay(s, input);
  if (!m) return 'Rig Manta before diving.';
  // A scan and receipt may have followed the pending brake. Preserve both.
  const t = s.trace!;
  if (k === 'B' && m.brake) {
    const i = t.lastIndexOf('B');
    return { ...s, trace: t.slice(0, i) + t.slice(i + 1) };
  }
  const n = advance(s, input, m, k);
  return typeof n === 'string' ? n : { ...s, trace: t + k };
}
export function undo(s: State): State {
  return { ...s, trace: s.trace ? s.trace.slice(0, -1) : null };
}
type Route = { cost: number; directions: Order[] };
// The charge-to-dock prediction uses the same directed current mechanics as the controls.
export function route(input: Input, at: number, to: number, avoidDock = false): Route {
  const dist = new Map<number, Route>([[at, { cost: 0, directions: [] }]]);
  const settled = new Set<number>();
  while (true) {
    const best = [...dist.entries()]
      .filter(([a]) => !settled.has(a))
      .sort((a, b) => a[1].cost - b[1].cost)[0];
    if (!best) return { cost: Infinity, directions: [] };
    const [from, d] = best;
    if (from === to) return d;
    settled.add(from);
    for (const move of moves) {
      for (const brake of [false, true]) {
        const n = step(input, from, move, brake);
        if (!n || (brake && !n.stream) || (avoidDock && n.at === dock)) continue;
        const cost = d.cost + n.cost;
        if (cost < (dist.get(n.at)?.cost ?? Infinity)) {
          dist.set(n.at, {
            cost,
            directions: brake ? [...d.directions, 'B', move] : [...d.directions, move],
          });
        }
      }
    }
  }
}

// Remaining thrusts and claw actions for the required return and the optional detour.
// The cell is on the far side of the current, so either recovery order must be considered.
export function demand(input: Input, m: Snapshot) {
  const home = route(input, m.at, dock).cost;
  const pickup = (at: number) => 3 - Number(m.fixed && m.at === at);
  const via = (a: number, b: number) => route(input, a, b, b === spare && (m.radio || a === radio)).cost;
  const need = m.radio ? home : via(m.at, radio) + pickup(radio) + via(radio, dock);
  const both = m.spare
    ? need
    : m.radio
      ? via(m.at, spare) + pickup(spare) + via(spare, dock)
      : Math.min(
          via(m.at, spare) + pickup(spare) + via(spare, radio) + 3 + via(radio, dock),
          via(m.at, radio) + pickup(radio) + via(radio, spare) + 3 + via(spare, dock),
        );
  return { home, need, both };
}
