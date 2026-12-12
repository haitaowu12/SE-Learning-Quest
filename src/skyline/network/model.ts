// Contract times are integer minutes after 08:00. A line has independent
// departures in each direction. Each rider reserves a complete itinerary.
export const stops = {
  pine: { name: 'Pine', x: 96, y: 120 },
  quay: { name: 'Quay', x: 310, y: 120 },
  point: { name: 'Point', x: 648, y: 120 },
  mill: { name: 'Mill', x: 96, y: 425 },
  dock: { name: 'Dock', x: 310, y: 425 },
  isle: { name: 'Isle', x: 648, y: 425 },
  reef: { name: 'Reef', x: 482, y: 272 },
};
export type Stop = keyof typeof stops;
export const nodes = Object.keys(stops) as Stop[];
function line(a: Stop, b: Stop, cost: number, time: number, phase: number, mode: 'Rail' | 'Ferry' = 'Rail') {
  return { a, b, cost, time, phase, mode, name: stops[a].name + ' – ' + stops[b].name };
}
export const lines = {
  p: line('pine', 'quay', 2, 4, 0),
  b: line('quay', 'point', 4, 6, 3),
  m: line('mill', 'dock', 2, 4, 0),
  f: line('dock', 'isle', 3, 6, 3, 'Ferry'),
  w: line('pine', 'mill', 2, 6, 0),
  c: line('quay', 'dock', 2, 5, 0),
  n: line('quay', 'reef', 2, 3, 0, 'Ferry'),
  s: line('dock', 'reef', 3, 4, 0),
  t: line('reef', 'point', 2, 4, 4),
  i: line('reef', 'isle', 2, 3, 4, 'Ferry'),
  e: line('point', 'isle', 2, 4, 0),
};
export type Link = keyof typeof lines;
export const links = Object.keys(lines) as Link[];
export type Level = { express: boolean; phase: number };
export type Plan = Partial<Record<Link, Level>>;
export type Demand = { from: Stop; to: Stop; count: number; by: number; at: number };
export type Case = { name: string; blocked: Link[]; demand: Demand[] };
export type Contract = {
  title: string;
  skill: string;
  brief: string;
  tip: string;
  lesson: string;
  prompt: string;
  budget: number;
  available: Link[];
  start: Plan;
  tests: Case[];
  resilient?: boolean;
};
export const name = (id: Stop) => stops[id].name;
export const clock = (n: number) =>
  String(8 + Math.floor(n / 60)).padStart(2, '0') + ':' + String(Math.floor(n) % 60).padStart(2, '0');
export function service(k: Link, l: Level) {
  const base = lines[k],
    x = l.express;
  return {
    ...base,
    cost: base.cost + (x ? 2 : 0),
    duration: base.time - (x ? 1 : 0),
    phase: l.phase,
    seats: x ? (base.mode === 'Rail' ? 8 : 6) : 4,
    every: x ? 4 : 6,
  };
}
export const built = (p: Plan) => links.filter((k) => p[k]);
export const spend = (p: Plan) => built(p).reduce((sum, k) => sum + service(k, p[k]!).cost, 0);
export function design(...keys: Link[]): Plan {
  return Object.fromEntries(keys.map((k) => [k, { express: false, phase: lines[k].phase }]));
}
const trip = (from: Stop, to: Stop, count: number, by: number, at = 0): Demand => ({
  from,
  to,
  count,
  by,
  at,
});
const test = (demand: Demand[], name = 'Timetable', ...blocked: Link[]): Case => ({ name, blocked, demand });
const north: Link[] = ['p', 'b', 'n', 't'];
const join: Link[] = [...north, 'm', 'c', 's'];
const concert = [trip('pine', 'point', 8, 17), trip('mill', 'point', 4, 17)];
const schools = [trip('pine', 'point', 4, 17), trip('mill', 'isle', 4, 17)];
const tide = [trip('pine', 'isle', 4, 23), trip('mill', 'isle', 4, 23)];
const last = [trip('pine', 'point', 4, 32), trip('mill', 'isle', 4, 32), trip('isle', 'pine', 4, 32)];
export const contracts: Contract[] = [
  {
    title: 'Across the sound',
    skill: 'System boundary',
    budget: 6,
    available: north,
    start: design('p'),
    brief: 'Connect Pine to Point. Tap a + to build a line, or drag between stations.',
    tip: 'The bridge costs four. The two links via Reef also cost four. Try both and compare arrival times.',
    lesson:
      'A direct connection can finish later. A shorter wait at an interchange can outweigh an extra transfer.',
    prompt: 'Which connection would you keep if every transfer took longer?',
    tests: [test([trip('pine', 'point', 4, 16)])],
  },
  {
    title: 'The missing minute',
    skill: 'Interface timing',
    budget: 8,
    available: north,
    start: design('p', 'b'),
    brief:
      'The training shift starts early. Test the existing service, then retime a departure or fund an express.',
    tip: 'Riders reach Quay at 08:04 and need one minute to transfer. Select the bridge and move its first departure to 08:05.',
    lesson:
      'Each timetable can work in isolation while the connection fails. A transfer needs a shared time allowance and an owner.',
    prompt: 'Who needs to agree to the connection before publishing the timetable?',
    tests: [test([trip('pine', 'point', 4, 12)])],
  },
  {
    title: 'The festival queue',
    skill: 'Shared capacity',
    budget: 14,
    available: join,
    start: design('p', 'b', 'm', 'c'),
    brief:
      'Two crowds share one platform. Get all 12 to Point. Reassign funds or raise capacity where seats run out.',
    tip: 'Try express trains on both links out of Pine and Quay. An 08:00 bridge cycle repeats at 08:04, 08:08 and 08:12.',
    lesson:
      'A faster feeder can still send riders into a full train. The last arrival reveals a bottleneck an average can hide.',
    prompt: 'Which improvement would stop helping if the crowd moved to Mill?',
    tests: [test(concert, 'Festival')],
  },
  {
    title: 'Bridge inspection',
    skill: 'Design for disruption',
    budget: 15,
    available: links,
    start: design('p', 'b', 'm', 'f'),
    brief: 'Keep both school trips on time with the bridge open and closed. One design must pass both tests.',
    tip: 'An alternate crossing through Reef can carry the north trip. Recover the cost of an unused bridge if you need it.',
    lesson: 'Closing a link tests the remaining service. A detour must meet the arrival target too.',
    prompt: 'Does this test prove there is a fallback when Reef closes?',
    tests: [test(schools), test(schools, 'Bridge closed', 'b')],
  },
  {
    title: 'The gale warning',
    skill: 'Common failure modes',
    budget: 17,
    available: links,
    start: design('p', 'm', 'n', 'i', 'f'),
    brief:
      'All ferries stop in a gale. The rail link at Isle closes on a separate day. Keep both groups moving.',
    tip: 'Try the outer ring with Quay to Dock instead of Pine to Mill. Remove both Reef ferries. Set the bridge to 08:00 and the east rail to 08:01.',
    lesson:
      'Two routes can share a single failure. Weather removes all three ferry options at once. The east rail fault was tested separately.',
    prompt: 'What service could you offer if both disruptions happened together?',
    tests: [test(tide), test(tide, 'Gale', 'n', 'f', 'i'), test(tide, 'East rail closed', 'e')],
  },
  {
    title: 'A loop to rely on',
    skill: 'Single-failure tolerance',
    budget: 18,
    available: links,
    start: design('p', 'm', 'b', 'f'),
    brief:
      'Three journeys, both directions. Keep every trip on time after the loss of any one line you build.',
    tip: 'Start with a ring around the outside. Check the slowest detour. Retime a transfer or upgrade a busy train. Try the east rail at 08:04 or make that link express.',
    lesson:
      'Every commissioned line was removed in turn. This covers one line outage under these timetables and loads. A storm, two failures or a larger crowd is a different claim.',
    prompt: 'Which common dependency could still disable several links at once?',
    tests: [test(last)],
    resilient: true,
  },
];
export function casesFor(c: Contract, p: Plan): Case[] {
  return c.resilient
    ? [...c.tests, ...built(p).map((k) => test(c.tests[0].demand, lines[k].name + ' closed', k))]
    : c.tests;
}
export type Leg = {
  key: Link;
  from: Stop;
  to: Stop;
  ready: number;
  depart: number;
  arrive: number;
  denied: number;
};
export type Journey = { group: number; start: Demand; legs: Leg[]; arrival: number | null; ok: boolean };
export type Run = {
  scenario: Case;
  journeys: Journey[];
  onTime: number;
  total: number;
  passed: boolean;
  end: number;
  last: number | null;
};
export function simulate(plan: Plan, scenario: Case): Run {
  const active = built(plan).filter((k) => !scenario.blocked.includes(k));
  const bookings = new Map<string, number>();
  const reservation = (k: Link, s: Stop, t: number) => k + s + t;
  function path(d: Demand) {
    // Earliest-arrival search for this rider, with the earlier riders' seats
    // fixed. Later boarding cannot overtake an earlier departure on one line.
    const settled = new Set<Stop>();
    const paths = new Map<Stop, Leg[]>([[d.from, []]]);
    const arrival = (s: Stop) => (s === d.from ? d.at : (paths.get(s)?.at(-1)?.arrive ?? Infinity));
    for (;;) {
      const here = nodes
        .filter((s) => !settled.has(s) && paths.has(s))
        .sort((a, b) => arrival(a) - arrival(b))[0];
      if (!here) return [];
      if (here === d.to) return paths.get(here)!;
      settled.add(here);
      const ready = arrival(here) + (here === d.from ? 0 : 1);
      for (const key of active) {
        const line = service(key, plan[key]!);
        const next = line.a === here ? line.b : line.b === here ? line.a : null;
        if (!next || settled.has(next)) continue;
        let depart = line.phase + Math.max(0, Math.ceil((ready - line.phase) / line.every)) * line.every;
        let denied = 0;
        while ((bookings.get(reservation(key, here, depart)) ?? 0) >= line.seats) {
          depart += line.every;
          denied++;
        }
        const arrive = depart + line.duration;
        if (arrive < arrival(next))
          paths.set(next, [
            ...paths.get(here)!,
            { key, from: here, to: next, ready, depart, arrive, denied },
          ]);
      }
    }
  }
  const riders = scenario.demand
    .flatMap((start, group) => Array.from({ length: start.count }, () => ({ start, group })))
    .sort((a, b) => a.start.at - b.start.at);
  const journeys = riders.map(({ start, group }) => {
    const legs = path(start);
    for (const l of legs) {
      const key = reservation(l.key, l.from, l.depart);
      bookings.set(key, (bookings.get(key) ?? 0) + 1);
    }
    const arrival = legs.at(-1)?.arrive ?? null;
    return { start, group, legs, arrival, ok: arrival !== null && arrival <= start.by };
  });
  const onTime = journeys.filter((j) => j.ok).length;
  const last = journeys.some((j) => j.arrival === null) ? null : Math.max(...journeys.map((j) => j.arrival!));
  const end = Math.max(...journeys.map((j) => j.arrival ?? j.start.by));
  return {
    scenario,
    journeys,
    onTime,
    total: journeys.length,
    passed: onTime === journeys.length,
    end,
    last,
  };
}
export const testPlan = (c: Contract, p: Plan) => casesFor(c, p).map((t) => simulate(p, t));
export function critical(run: Run) {
  return (
    run.journeys.find((j) => j.arrival === null) ??
    run.journeys.reduce((a, b) => (a.arrival! - a.start.by >= b.arrival! - b.start.by ? a : b))
  );
}
export function diagnosis(run: Run) {
  const j = critical(run),
    d = j.start;
  if (j.arrival === null) return name(d.from) + ' has no open path to ' + name(d.to) + '.';
  const margin = d.by - j.arrival;
  if (run.passed) return 'Everyone on time. Tightest margin · ' + margin + ' min.';
  const wait = [...j.legs].sort((a, b) => b.depart - b.ready - (a.depart - a.ready))[0];
  const full = j.legs.find((l) => l.denied);
  const delay = full
    ? name(full.from) + ' ran out of seats.'
    : wait.depart > wait.ready
      ? 'Wait at ' + name(wait.from) + ' · ' + (wait.depart - wait.ready) + ' min.'
      : 'Travel time exceeds the allowance.';
  return name(d.from) + ' to ' + name(d.to) + ' · ' + -margin + ' min late. ' + delay;
}
