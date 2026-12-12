import { crossings, distance, ferryAt, haven, probeLink, replySeconds, tower, traceRadio, trafficAt } from './watch.ts';
import type { Point } from './watch.ts';

// A controlled comparison. The cutter has already laid the buoys, and is
// alongside for the night test. Vessels stay on their test courses for the
// full recording even when the bridge would have ordered a turn earlier.
export const trialDuration = 6;
const start = 4;
const hz = 60;
export interface Plan {
  buoys: Point[];
  call: number | null;
}
export const cases = [
  {
    name: 'Reef',
    question: 'Both radios are in range. Why is the far side dark?',
    coordinates: [[-10, -2], [2, -2], [12, 3]],
    movable: 1,
    lesson: 'One clear hop only checks two radios. The ferry’s reply tests the entire route.',
  },
  {
    name: 'Traffic',
    question: 'The warning cuts out as the coaster passes. How long can you hold the link?',
    coordinates: [[-15, 6], [-5, 10], [5, 11], [16, 5]],
    movable: 3,
    lesson: 'These radios stayed the same. A change in position kept the warning clear long enough to act.',
  },
  {
    name: 'Night',
    question: 'The radio is lit. Can you get a reply from the deckhand working aft?',
    coordinates: [[-13, 5], [-3, 8], [7, 12], [17, 12]],
    movable: -1,
    lesson: 'A receipt checks delivery to a device. The reply also depends on a person being there in time.',
  },
];

export function original(level: number): Plan {
  return { buoys: cases[level].coordinates.map(([x, z]) => ({ x, z })), call: null };
}
export function openWater(level: number, plan: Plan, point: Point) {
  return point.x >= -25 && point.x <= 25 && point.z >= -12 && point.z <= 13
    && [...crossings[level].reefs, { ...tower, radius: 2.8 }, { ...haven, radius: 2.3 }]
      .every((r) => distance(point, r) >= r.radius + 0.65)
    && plan.buoys.every((b, i) => i === cases[level].movable || distance(point, b) >= 2.25);
}
export function snapshot(level: number, plan: Plan, t: number) {
  const chart = crossings[level];
  const ferry = ferryAt(chart, start + t);
  const traffic = trafficAt(level, start + t);
  const signal = traceRadio(plan.buoys, ferry, chart, traffic);
  const ready = !chart.needsLookout || (plan.call !== null && t >= plan.call);
  return { signal, traffic, ferry, ready };
}
export function firstGap(level: number, plan: Plan, t: number) {
  const { signal, traffic } = snapshot(level, plan, t);
  if (signal.received) return null;
  // Find the closest reachable/unreachable pair, independent of drop order.
  return signal.nodes.flatMap((target, i) => signal.reached.has(i)
    ? [] : [{ ...probeLink(signal, target, crossings[level], traffic), i, target }])
    .sort((a, b) => a.gap - b.gap)[0];
}

type Sample = 'gap' | 'empty' | 'ready';
export function evaluate(level: number, plan: Plan) {
  const bands: { state: Sample; begin: number; end: number }[] = [];
  let held = 0, longest = 0, turn: number | null = null;
  for (let i = 1; i <= hz * trialDuration; i++) {
    const t = i / hz;
    const { signal } = snapshot(level, plan, t);
    // A horn on a tick boundary is credited from the next interval.
    const crew = !crossings[level].needsLookout || (plan.call !== null && (i - 1) / hz >= plan.call);
    const state = !signal.received ? 'gap' : crew ? 'ready' : 'empty';
    const last = bands.at(-1);
    if (last && last.state === state) last.end = t;
    else bands.push({ state, begin: (i - 1) / hz, end: t });
    held = state === 'ready' ? held + 1 : 0;
    longest = Math.max(longest, held);
    if (held === hz * replySeconds && turn === null) turn = t;
  }
  return { bands, turn, longest: longest / hz, continuous: bands.every(b => b.state !== 'gap') };
}
