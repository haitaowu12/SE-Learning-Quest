// Fictional transfer service. All intervals are integer minutes from shift start.
// A run stores orders, never a trusted grade or a patched simulator snapshot.
export type Side = 'North' | 'South';
export type Route = 'Bridge' | 'Loop';
export interface Wave {
  side: Side;
  at: number;
  count: number;
  due: number;
  ferry: boolean;
}
export interface Shift {
  title: string;
  hour: number;
  duration: number;
  sets: number;
  permits: number;
  closed?: [number, number];
  waves: Wave[];
  goal: number;
  minimum?: number;
  assignment: string;
  principle: string;
  lesson: string;
  question: string;
}
const n = (at: number, count: number, due: number, ferry = false): Wave => ({
  side: 'North',
  at,
  count,
  due,
  ferry,
});
const s = (at: number, count: number, due: number, ferry = false): Wave => ({
  side: 'South',
  at,
  count,
  due,
  ferry,
});
export const shifts: Shift[] = [
  {
    title: 'The morning bell',
    hour: 8,
    duration: 11,
    sets: 2,
    permits: 0,
    goal: 42,
    waves: [n(0, 10, 5), s(0, 8, 5), n(2, 12, 9), s(4, 12, 11)],
    assignment: 'Get every rider to Pier 9 by their deadline. Both platforms share a bridge.',
    principle: 'Shared capacity',
    lesson:
      'Each set carries twelve. A second departure needs a free bridge and a spare set. Increasing only one of those resources can leave a queue.',
    question: 'Which resource delayed your next departure first?',
  },
  {
    title: 'The turning tide',
    hour: 10,
    duration: 13,
    sets: 2,
    permits: 1,
    goal: 48,
    waves: [n(0, 4, 7), s(0, 12, 4), n(2, 8, 7), n(4, 12, 10), s(6, 12, 13)],
    assignment: 'A school group arrives in two waves at North. Get everyone there with two sets.',
    principle: 'Batching and delay',
    lesson:
      'Sending the first small group immediately takes a set out of service for at least five minutes. Holding for the next wave can free an entire departure.',
    question: 'When is a deliberate wait better than a faster dispatch?',
  },
  {
    title: 'Span under repair',
    hour: 13,
    duration: 14,
    sets: 3,
    permits: 2,
    goal: 58,
    closed: [4, 10],
    waves: [n(0, 10, 5), s(0, 12, 6), s(3, 12, 9), n(6, 12, 12), s(9, 12, 14)],
    assignment: 'The bridge closes from 13:04 to 13:10. Time the two loop permits around the work.',
    principle: 'Planned degraded service',
    lesson:
      'The loop keeps the route open, but each set stays away two minutes longer. An outage changes the timetable and the availability of rolling stock.',
    question: 'How early must you commit to the diversion to protect both groups?',
  },
  {
    title: 'Priority boarding',
    hour: 16,
    duration: 15,
    sets: 3,
    permits: 1,
    goal: 58,
    waves: [n(0, 12, 10), s(0, 12, 6), n(1, 8, 5, true), s(4, 12, 13), s(5, 8, 9, true), n(8, 8, 15)],
    assignment: 'Transfer passengers arrive behind the regular queue. All sixteen must catch their sailing.',
    principle: 'Allocation and exceptions',
    lesson:
      'First-in service treats arrival order consistently. A protected transfer changes who waits and can shift the delay to another platform.',
    question: 'Which promise would you check before accepting a new boarding priority?',
  },
  {
    title: 'The last sailing',
    hour: 19,
    duration: 18,
    sets: 3,
    permits: 2,
    goal: 80,
    minimum: 38,
    closed: [6, 10],
    waves: [
      s(0, 12, 5),
      n(0, 12, 10),
      n(2, 8, 6, true),
      s(4, 12, 12),
      n(5, 12, 14),
      s(7, 8, 14, true),
      n(9, 12, 16),
      s(12, 12, 18),
    ],
    assignment: 'Meet the ferry connection during a closure. Deliver at least 38 on time from each platform.',
    principle: 'Integrated acceptance',
    lesson:
      'Count each platform separately. A strong total can conceal a missed transfer or a whole neighbourhood receiving less than its promised service.',
    question: 'What happens to those claims if the pier adds a one-minute check?',
  },
];
export const capacity = 12;
export const journey = { Bridge: 3, Loop: 5 };
export const exclusive = { Bridge: 2, Loop: 3 };
export type Order = { side: Side; route: Route; priority: boolean };
export type Action = Order | null;
export type Ride = Order & {
  depart: number;
  arrive: number;
  ready: number;
  count: number;
  load: Wave[];
  set: number;
};
export const sum = (waves: Wave[]) => waves.reduce((a, w) => a + w.count, 0);
export const clock = (m: Shift, t: number) =>
  String(m.hour + Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
export const onSide = (list: Wave[], side: Side) => list.filter((w) => w.side === side);
export function initial(m: Shift) {
  return {
    time: 0,
    rides: [] as Ride[],
    queue: m.waves.filter((w) => w.at === 0),
    ready: Array<number>(m.sets).fill(0),
    free: { Bridge: 0, Loop: 0 },
    permits: m.permits,
  };
}
export type State = ReturnType<typeof initial>;
export function routeBlock(m: Shift, state: State, r: Route): string | null {
  const { time: t } = state;
  if (r === 'Loop' && !state.permits) return 'No permits';
  if (t + journey[r] > m.duration) return 'Too late';
  if (r === 'Bridge' && m.closed && t + exclusive.Bridge > m.closed[0] && t < m.closed[1])
    return 'Work to ' + clock(m, m.closed[1]);
  return state.free[r] > t ? 'Free ' + clock(m, state.free[r]) : null;
}
export function loadTrain(q: Wave[], side: Side, priority: boolean) {
  const boarding = onSide(q, side);
  if (priority) boarding.sort((a, b) => Number(b.ferry) - Number(a.ferry));
  const load: Wave[] = [];
  const left = new Map<Wave, number>();
  let space = capacity;
  for (const w of boarding) {
    const count = Math.min(w.count, space);
    if (!count) break;
    space -= count;
    left.set(w, w.count - count);
    load.push({ ...w, count });
  }
  const queue = q.map((w) => ({ ...w, count: left.get(w) ?? w.count })).filter((w) => w.count > 0);
  return { load, queue };
}
export function advance(m: Shift, state: State, order: Action): State {
  const t = state.time;
  if (t >= m.duration) throw Error('Shift closed');
  const p = {
    ...state,
    time: t + 1,
    ready: [...state.ready],
    rides: [...state.rides],
    free: { ...state.free },
  };
  if (order) {
    const { route, side, priority } = order;
    if (
      !['Bridge', 'Loop'].includes(route) ||
      !['North', 'South'].includes(side) ||
      typeof priority !== 'boolean'
    )
      throw Error('Invalid dispatch order');
    const stop = routeBlock(m, state, route);
    if (stop) throw Error(stop);
    const set = p.ready.findIndex((x) => x <= t);
    if (set < 0) throw Error('No set available');
    const { queue, load } = loadTrain(p.queue, side, priority);
    if (!load.length) throw Error('Nobody waiting');
    p.queue = queue;
    const arrive = t + journey[route];
    p.rides.push({ ...order, set, load, depart: t, arrive, ready: arrive + 2, count: sum(load) });
    p.ready[set] = arrive + 2;
    p.free[route] = t + exclusive[route];
    if (route === 'Loop') p.permits--;
  }
  p.queue = p.queue.concat(m.waves.filter((w) => w.at === p.time));
  return p;
}
export function run(m: Shift, orders: Action[]) {
  return orders.reduce((state, a) => advance(m, state, a), initial(m));
}
export function evidence(m: Shift, state: State, extraMinute = false) {
  // The perturbation is a check on foot after alighting. It cannot change set circulation.
  const arrived = state.rides.filter((r) => r.arrive <= state.time);
  const landings = arrived.flatMap((r) =>
    r.load.map((w) => ({ ...w, margin: w.due - r.arrive - Number(extraMinute) })),
  );
  const onTime = landings.filter((w) => w.margin >= 0);
  const north = sum(onSide(onTime, 'North')),
    south = sum(onSide(onTime, 'South'));
  const ferry = sum(onTime.filter((w) => w.ferry));
  const needed = sum(m.waves.filter((w) => w.ferry));
  const total = north + south;
  const pending = sum(state.queue),
    due = sum(m.waves.filter((w) => w.at > state.time));
  const riding = sum(m.waves) - sum(landings) - pending - due;
  const late = sum(landings) - total;
  const meets = total >= m.goal && ferry === needed && Math.min(north, south) >= (m.minimum ?? 0);
  const pass = state.time === m.duration && meets;
  return { total, north, south, ferry, needed, pending, due, riding, late, pass, landings, met: meets };
}

export interface Attempt {
  orders: Action[];
  previous?: Action[];
  best?: Action[];
}
export type Save = { version: 1; index: number; records: Attempt[] };
export function blank(): Save {
  return { version: 1, index: 0, records: shifts.map(() => ({ orders: [] })) };
}
export function record(save: Save, orders: Action[]): Save {
  const i = save.index,
    m = shifts[i],
    a = save.records[i];
  const next = { ...a, orders };
  if (a.orders.length === m.duration) next.previous = a.orders;
  if (orders.length === m.duration) {
    const e = evidence(m, run(m, orders));
    const old = a.best ? evidence(m, run(m, a.best)) : null;
    if (e.pass && (!old || e.total > old.total)) next.best = orders;
  }
  return { ...save, records: save.records.map((x, j) => (i === j ? next : x)) };
}
export function parse(text: string): Save {
  const x = JSON.parse(text) as Save;
  if (
    x?.version !== 1 ||
    !Array.isArray(x.records) ||
    x.records.length !== shifts.length ||
    !Number.isInteger(x.index) ||
    !shifts[x.index]
  )
    throw Error('Unknown control log');
  for (const [i, a] of x.records.entries()) {
    const m = shifts[i];
    function read(orders: Action[], complete: boolean) {
      if (
        !Array.isArray(orders) ||
        orders.length > m.duration ||
        (complete && orders.length !== m.duration) ||
        orders.some((v) => v !== null && (typeof v !== 'object' || Array.isArray(v)))
      )
        throw Error('Invalid run');
      return evidence(m, run(m, orders));
    }
    const current = read(a.orders, false);
    if (a.previous !== undefined) read(a.previous, true);
    if ((a.best !== undefined && !read(a.best, true).pass) || (current.pass && !a.best))
      throw Error('Invalid award');
  }
  return x;
}
export const key = () => 'skyline.control.v1:' + location.pathname.replace(/\/$/, '');
let tab: Save | null = null;
export function readSave() {
  if (tab) return { data: tab, local: false, raw: null };
  try {
    const text = localStorage.getItem(key());
    return { data: text === null ? blank() : parse(text), local: true, raw: text };
  } catch {
    return { data: blank(), local: false, raw: null };
  }
}
export function persist(data: Save, local: boolean, previous: string | null) {
  if (local)
    try {
      if (localStorage.getItem(key()) === previous) {
        localStorage.setItem(key(), JSON.stringify(data));
        return true;
      }
    } catch {
      /* Use tab memory. */
    }
  tab = data;
  return false;
}
export function controlProgress() {
  return { completed: readSave().data.records.filter((a) => a.best).length, total: shifts.length };
}
