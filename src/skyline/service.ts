// All times are integer seconds on the fictional Quay clock. The board and
// evidence book both consume this trace, including passengers left behind.
export const routes = ['Local lift', 'Express lift', 'Twin lifts', 'Ramp', 'Express + ramp'] as const;
export const costs = [0, 2, 2, 2, 3];
export const descriptions = [
  '2 per trip · 42 s, then 66 s',
  '2 per trip · 30 s, then 54 s',
  '4 at once · 42 s',
  '4 at once · 48 s',
  'Ramp open? Take it. Otherwise use the express lift.',
];
export type Condition = 'regular' | 'concert' | 'late' | 'outage' | 'ice' | 'combined';
export const conditions: Record<Condition, { name: string; brief: string }> = {
  regular: { name: 'Evening', brief: 'Four can take the stairs. Two need step-free access.' },
  concert: {
    name: 'Concert',
    brief: 'Four riders now need step-free access. The island bus leaves on time.',
  },
  late: { name: 'Late train', brief: 'Track work adds 10 seconds to the train trip.' },
  outage: { name: 'Lifts out', brief: 'The lifts are offline. A ramp would still work.' },
  combined: { name: 'Ice + outage', brief: 'The ramp freezes while the lifts are offline.' },
  ice: { name: 'Icy ramp', brief: 'The ramp is closed. The lifts are running.' },
};
export type Plan = { early: number; route: number; hold: number };
type Shift = {
  title: string;
  goal: string;
  tests: Condition[];
  budget: number;
  maxHold: number;
  options: number;
  lesson: string;
  skill: string;
  question: string;
};
export const shifts: Shift[] = [
  {
    title: 'The last ferry',
    goal: 'Get all six riders aboard before the ferry leaves.',
    tests: ['regular'],
    budget: 2,
    maxHold: 20,
    options: 2,
    skill: 'End-to-end timing',
    lesson:
      'An on-time train can still strand a rider. The connection depends on the last person reaching the boat.',
    question: 'Where does the clock stop in your own service?',
  },
  {
    title: 'Concert night',
    goal: 'Board eight riders. Hold at most 10 s or they miss the island bus.',
    tests: ['concert'],
    budget: 4,
    maxHold: 10,
    options: 3,
    skill: 'Capacity and queues',
    lesson:
      'The fastest cabin can still leave a queue. Compare the last arrival for two cabins with the second trip of one.',
    question: 'Which shared resource would form a queue under peak demand?',
  },
  {
    title: 'A ten-second delay',
    goal: 'Keep the bus connection on both trips with one plan.',
    tests: ['concert', 'late'],
    budget: 4,
    maxHold: 10,
    options: 3,
    skill: 'Operating margin',
    lesson:
      'The delayed train uses ten seconds of spare time. A test on the usual timetable alone cannot establish the delayed case.',
    question: 'What variation could consume your remaining margin?',
  },
  {
    title: 'The winter crossing',
    goal: 'Keep the bus connection through three separate disruptions.',
    tests: ['outage', 'ice', 'late'],
    budget: 6,
    maxHold: 10,
    options: 5,
    skill: 'Resilience and regression',
    lesson:
      'Two cabins share a failure mode. The ramp provides a different route, and the express lift covers an icy ramp. You tested each disruption separately.',
    question: 'What happens if the ramp freezes during a lift outage?',
  },
];
export const initial: Plan = { early: 0, route: 0, hold: 0 };
export const price = (p: Plan) => (p.early + p.hold) / 10 + costs[p.route];
export const same = (a: Plan, b: Plan) => a.early === b.early && a.route === b.route && a.hold === b.hold;
export function validPlan(shift: Shift, p: Plan) {
  return (
    p != null &&
    [0, 10, 20].includes(p.early) &&
    [0, 10, 20].includes(p.hold) &&
    Number.isInteger(p.route) &&
    p.route >= 0 &&
    p.route < shift.options &&
    price(p) <= shift.budget
  );
}
export type Path = 'stairs' | 'lift' | 'ramp' | 'closed';
export type Party = { path: Path; count: number; ready: number | null; trip: number; duration: number };
export function simulate(stage: number, p: Plan, scenario: Condition) {
  const shift = shifts[stage];
  if (
    !shift ||
    (!shift.tests.includes(scenario) && !(stage === 3 && scenario === 'combined')) ||
    !validPlan(shift, p)
  )
    throw Error('Invalid crossing');
  const arrival = 25 - p.early + (scenario === 'late' ? 10 : 0);
  const departure = 60 + p.hold;
  const need = scenario === 'regular' ? 2 : 4;
  const ramp = p.route >= 3 && scenario !== 'ice' && scenario !== 'combined';
  const lift = p.route !== 3 && scenario !== 'outage' && scenario !== 'combined';
  const express = p.route === 1 || p.route === 4;
  const parties: Party[] = [{ path: 'stairs', count: 4, ready: arrival + 28, duration: 28, trip: 0 }];
  for (let i = 0; i < need / 2; i++) {
    const trip = p.route === 2 || ramp ? 0 : i;
    const duration = ramp ? 48 : express ? 30 : 42;
    parties.push({
      path: ramp ? 'ramp' : lift ? 'lift' : 'closed',
      count: 2,
      trip,
      duration,
      ready: ramp || lift ? arrival + duration + 24 * trip : null,
    });
  }
  const last = parties[parties.length - 1].ready;
  const aboard = parties.reduce((n, g) => n + (g.ready !== null && g.ready <= departure ? g.count : 0), 0);
  const margin = last === null ? null : departure - last;
  const bus = p.hold <= shift.maxHold;
  const passed = bus && margin !== null && margin >= 0;
  const total = 4 + need;
  const finish = Math.max(departure + 7, last ?? 0);
  return {
    stage,
    plan: { ...p },
    scenario,
    parties,
    arrival,
    departure,
    last,
    total,
    aboard,
    margin,
    bus,
    passed,
    finish,
  };
}
export type Trial = ReturnType<typeof simulate>;
export function boardedAt(t: Trial, second: number) {
  return t.parties.reduce(
    (n, g) => n + (g.ready !== null && g.ready <= Math.min(second, t.departure) ? g.count : 0),
    0,
  );
}
export function finding(t: Trial) {
  const missed = t.total - t.aboard;
  if (t.scenario === 'combined') return 'Four riders are stranded. The two fallback routes failed together.';
  if (!t.bus)
    return `The island bus left ${t.plan.hold - shifts[t.stage].maxHold} s before the ferry arrived. Cut the hold or move time upstream.`;
  if (t.margin === null)
    return t.scenario === 'ice'
      ? 'Four riders are stuck above the icy ramp. Keep a lift available too.'
      : 'The lift has stopped. A second cabin shares the same outage. Give riders a route without a motor.';
  if (t.margin < 0)
    return (
      `${missed} missed the boat by up to ${-t.margin} s. ` +
      (t.parties.at(-1)?.trip
        ? 'The second pair waited 24 s for the next cabin.'
        : t.scenario === 'late'
          ? 'The late train used up your spare time.'
          : 'Try an earlier train, a faster transfer or a later ferry.')
    );
  return (
    `All ${t.total} aboard ${t.margin ? 'with ' + t.margin + ' s to spare' : 'at the last second'}.` +
    (t.stage ? ` Bus connection kept.` : ' The last pair made it down the lift.')
  );
}

// Retain inputs only. A reported result is never accepted from storage.
export type RecordOfShift = { plan: Plan; trials: Condition[] };
export type Progress = {
  v: 1;
  signed: RecordOfShift[];
  work: RecordOfShift;
  joint?: boolean;
  previous?: RecordOfShift;
};
export const blank = (): Progress => ({ v: 1, signed: [], work: { plan: { ...initial }, trials: [] } });
export function covers(i: number, work: RecordOfShift) {
  return shifts[i].tests.every((c) => work.trials.includes(c) && simulate(i, work.plan, c).passed);
}
export function runTrial(s: Progress, test: Condition): Progress {
  const i = s.signed.length;
  if (!shifts[i]?.tests.includes(test)) throw Error('Not an open test');
  simulate(i, s.work.plan, test);
  return { ...s, work: { plan: s.work.plan, trials: [...s.work.trials.filter((c) => c !== test), test] } };
}
export function change(s: Progress, plan: Plan): Progress {
  const i = s.signed.length;
  if (!shifts[i] || !validPlan(shifts[i], plan) || same(s.work.plan, plan)) return s;
  return { ...s, previous: s.work.trials.length ? s.work : s.previous, work: { plan, trials: [] } };
}
export function sign(s: Progress): Progress {
  const i = s.signed.length;
  if (!shifts[i] || !covers(i, s.work)) return s;
  return { v: 1, signed: [...s.signed, s.work], work: { plan: { ...s.work.plan }, trials: [] } };
}
export function parseProgress(text: string): Progress {
  const x: Progress = JSON.parse(text);
  function read(i: number, r: RecordOfShift) {
    const sh = shifts[i];
    if (
      !r ||
      !validPlan(sh, r.plan) ||
      !Array.isArray(r.trials) ||
      r.trials.length > sh.tests.length ||
      r.trials.some((t) => !sh.tests.includes(t)) ||
      new Set(r.trials).size !== r.trials.length
    )
      throw Error('Invalid trial');
    return { plan: { early: r.plan.early, hold: r.plan.hold, route: r.plan.route }, trials: r.trials };
  }
  if (x?.v !== 1 || !Array.isArray(x.signed) || x.signed.length > shifts.length) throw Error('Unknown log');
  const signed = x.signed.map((r, i) => {
    const w = read(i, r);
    if (!covers(i, w)) throw Error('Missing observations');
    return w;
  });
  const i = Math.min(signed.length, shifts.length - 1);
  if (x.previous && !shifts[signed.length]) throw Error('Unexpected earlier test');
  return {
    v: 1,
    signed,
    joint: signed.length === shifts.length && x.joint === true,
    work: read(i, x.work),
    previous: x.previous ? read(i, x.previous) : undefined,
  };
}
