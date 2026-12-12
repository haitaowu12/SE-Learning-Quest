import { simulate as reserve, service } from '../network/model.ts';
import { advance, initial, evidence, routeBlock, capacity } from '../control/model.ts';
import type { Shift, Action } from '../control/model.ts';
import { simulate as transfer, price, shifts, validPlan } from '../service.ts';
import type { Plan as TransferPlan } from '../service.ts';

export const cases = [
  { name: 'Opening day', brief: 'Four commuters are first in line. Get all eight visitors to the ferry.' },
  { name: 'Crowd', brief: 'Eight commuters are first in line. The shuttle has only twelve seats.' },
  { name: 'Bridge works', brief: 'The bridge closes from 08:04 until 08:08. The loop takes five minutes.' },
  {
    name: 'Stress test',
    brief: 'The crowd and closure coincide. An extra 20 s security check applies to everyone at the pier.',
  },
] as const;
export const allowance = 10;
export type Plan = {
  express: boolean;
  minute: number;
  priority: boolean;
  divert: boolean;
  prepay: boolean;
  quay: TransferPlan;
};
export const reference = (): Plan => ({
  express: true,
  minute: 6,
  priority: false,
  divert: false,
  prepay: false,
  quay: { route: 2, early: 0, hold: 10 },
});
export const spend = (p: Plan) =>
  Number(p.express) * 2 +
  6 -
  p.minute +
  Number(p.priority) +
  Number(p.divert) +
  Number(p.prepay) +
  price(p.quay);
export function lawful(p: Plan) {
  return (
    !!p &&
    [p.express, p.priority, p.divert, p.prepay].every((x) => typeof x === 'boolean') &&
    [4, 5, 6].includes(p.minute) &&
    validPlan(shifts[2], p.quay)
  );
}
export const stamp = (s: number) =>
  '08:' + String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(Math.floor(s % 60)).padStart(2, '0');
export const equal = (p: Plan, q: Plan) =>
  p.express === q.express &&
  p.minute === q.minute &&
  p.priority === q.priority &&
  p.divert === q.divert &&
  p.prepay === q.prepay &&
  p.quay.early === q.quay.early &&
  p.quay.hold === q.quay.hold &&
  p.quay.route === q.quay.route;
export const requirement = [0, 1, 2];
export function run(p: Plan, c: number) {
  if (!lawful(p) || !Number.isInteger(c) || !cases[c]) throw Error('Unknown operating plan');
  const crowd = c === 1 || c === 3,
    closed = c >= 2;
  const inbound = { express: p.express, phase: 0 };
  const rail = reserve(
    { p: inbound },
    { name: 'Pine', blocked: [], demand: [{ from: 'pine', to: 'quay', count: 8, by: 10, at: 0 }] },
  );
  const locals = crowd ? 8 : 4;
  const shift: Shift = {
    hour: 8,
    title: 'Through Ticket',
    duration: 14,
    sets: 3,
    permits: 1,
    assignment: 'Reach Pier 9 by 08:11.',
    principle: 'Shared margin',
    question: 'Who owns the handoff?',
    lesson: 'Track the final passenger.',
    goal: locals + rail.total,
    closed: closed ? [4, 8] : undefined,
    waves: [
      { side: 'North', at: 0, count: locals, due: 11, ferry: false },
      ...rail.journeys.map((j) => ({
        side: 'North' as const,
        at: j.arrival! + 1,
        count: 1,
        due: 11,
        ferry: true,
      })),
    ],
  };
  // A minute for walking at Quay. The relief bridge departures run when needed.
  // All through passengers enter in ticket order. The last four need step-free access.
  let state = initial(shift);
  for (let t = 0; t < shift.duration; t++) {
    let order: Action = null;
    if (t === p.minute && (!closed || p.divert))
      order = { side: 'North', priority: p.priority, route: closed ? 'Loop' : 'Bridge' };
    if (t >= 8 && state.queue.length && !routeBlock(shift, state, 'Bridge'))
      order = { side: 'North', priority: p.priority, route: 'Bridge' };
    state = advance(shift, state, order);
  }
  const shuttle = evidence(shift, state);
  const landings = state.rides.flatMap((r) => r.load.filter((w) => w.ferry).map(() => r));
  if (landings.length !== 8) throw Error('Relief schedule lost a passenger');
  // Dispatch uses minutes. At Pier 9, convert each landing to seconds and
  // apply the corresponding party's transfer time. Both step-free pairs share
  // a shuttle for every permitted plan, so the two lift trips share a clock.
  const pier = transfer(2, p.quay, 'concert');
  const check = (p.prepay ? 0 : 8) + (c === 3 ? 20 : 0);
  const scheduled = 9 * 60,
    sailing = scheduled + pier.departure;
  const people = rail.journeys.map((jr, i) => {
    const group = i < 4 ? 0 : i < 6 ? 1 : 2;
    const ride = landings[i];
    const doors = ride.arrive * 60 + check + pier.arrival;
    const ready = ride.arrive * 60 + check + pier.parties[group].ready!;
    return {
      rail: jr.arrival! * 60,
      leave: jr.legs[0].depart * 60,
      depart: ride.depart * 60,
      route: ride.route,
      pier: ride.arrive * 60,
      doors,
      ready,
      aboard: ready <= sailing,
    };
  });
  const first = people[0],
    last = people[7],
    margin = sailing - last.ready;
  const aboard = people.filter((x) => x.aboard).length;
  const tests = [rail.passed, shuttle.pass, pier.passed];
  const credits = spend(p);
  const pass = aboard === 8 && pier.bus && shuttle.pass && rail.passed && credits <= allowance && pier.passed;
  const reason =
    credits > allowance
      ? 'Over budget by ' + (credits - allowance) + '. Free a credit before signing.'
      : !pier.bus
        ? 'A 20 s hold breaks the island bus connection. Recover time before the pier.'
        : !p.express
          ? 'Four riders wait for the second local train and reach Quay at 08:10. Change the feeder.'
          : closed && !p.divert
            ? 'The shuttle waits until 08:08 for the bridge to reopen. The loop is available.'
            : crowd && !p.priority
              ? 'Four visitors lose their seats to the crowd and take the 08:08 relief. Who should board first?'
              : closed && p.minute > 4
                ? 'The loop takes five minutes. Send the shuttle earlier to reach the pier by 08:09.'
                : !pier.passed
                  ? 'Pier 9 misses its own test. Check the last lift cycle and the bus limit.'
                  : margin < 0
                    ? 'All three local checks pass. The ' +
                      check +
                      ' s pier check consumes the spare time. Recover ' +
                      -margin +
                      ' s.'
                    : 'Every visitor boards. The final pair has ' +
                      margin +
                      ' s to spare, and every commuter is on time.';
  return {
    plan: p,
    scenario: c,
    first,
    last,
    people,
    locals,
    check,
    credits,
    sailing,
    aboard,
    tests,
    pass,
    reason,
    margin,
    pier,
    shuttle,
    seats: service('p', inbound).seats,
    capacity,
    finish: Math.max(last.ready, sailing + 35),
  };
}
export type Result = ReturnType<typeof run>;
export const covers = (p: Plan, tests: number[]) =>
  lawful(p) && requirement.every((i) => tests.includes(i) && run(p, i).pass);
