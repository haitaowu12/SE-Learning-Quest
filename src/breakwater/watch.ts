export interface Point {
  x: number;
  z: number;
}
export interface Reef extends Point {
  radius: number;
  height: number;
}
export type Mode = 'title' | 'playing' | 'paused' | 'returning' | 'won' | 'lost';
export interface Crossing {
  name: string;
  briefing: string;
  mission: string;
  seconds: number;
  range: number;
  inventory: number;
  tide: number;
  needsLookout: boolean;
  reefs: Reef[];
}
export const tower: Point = { x: -21, z: -3 };
export const haven: Point = { x: 20, z: -8 };
export const berth: Point = { x: 19, z: -3.2 };
export const crossings: Crossing[] = [
  {
    name: 'The mail boat',
    briefing:
      'Lay a chain of radio buoys from West Light to the mail boat. Each buoy must see the next across open water.',
    mission: 'Join West Light to the ferry before the squall.',
    seconds: 100,
    range: 15,
    inventory: 3,
    tide: 0.2,
    needsLookout: false,
    reefs: [
      { x: -2, z: -2, radius: 3.3, height: 3.5 },
      { x: 7, z: -9, radius: 2.4, height: 2.4 },
    ],
  },
  {
    name: 'The split channel',
    briefing:
      'The tide is running. Rock stacks and the passing cargo boat can both interrupt a radio link. Watch where you lay your buoys.',
    mission: 'Keep the warning route clear of reefs and traffic.',
    seconds: 85,
    range: 13,
    inventory: 4,
    tide: 1.2,
    needsLookout: false,
    reefs: [
      { x: -10, z: 0, radius: 3.3, height: 4.8 },
      { x: 1, z: 5, radius: 3.4, height: 4.6 },
      { x: 7, z: -6, radius: 3, height: 3.7 },
    ],
  },
  {
    name: 'The night watch',
    briefing:
      'The night crew are working aft. The wheelhouse is empty. Get the storm warning to someone who can turn the ferry.',
    mission: 'Get the warning to the person who can turn the ferry.',
    seconds: 95,
    range: 14,
    inventory: 4,
    tide: 0.8,
    needsLookout: true,
    reefs: [
      { x: -7, z: -2, radius: 3.4, height: 4 },
      { x: 4, z: -7, radius: 3, height: 3.8 },
      { x: 6, z: 7, radius: 2.3, height: 2.8 },
    ],
  },
];
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);
export const replySeconds = 2;
export const hornRange = 6.2;

// Both the live watch and chart-room tests use these paths and the same visibility rules.
export function ferryAt(chart: Crossing, elapsed: number) {
  const t = Math.min(1, elapsed / chart.seconds);
  return { x: 19 + 1.4 * Math.sin(t * Math.PI * 2), z: 3 + 7 * t };
}
export function trafficAt(level: number, elapsed: number): Reef | undefined {
  if (level === 0) return undefined;
  return { x: 13.5, z: -1 + Math.sin(elapsed * 0.11) * 10, radius: 1.6, height: 2.1 };
}
export function radioPath(a: Point, b: Point, chart: Crossing, traffic?: Reef) {
  if (distance(a, b) > chart.range) return false;
  const dx = b.x - a.x,
    dz = b.z - a.z;
  const blockers = traffic ? [...chart.reefs, traffic] : chart.reefs;
  return blockers.every((reef) => {
    const t = Math.max(
      0,
      Math.min(1, ((reef.x - a.x) * dx + (reef.z - a.z) * dz) / (dx * dx + dz * dz || 1)),
    );
    return Math.hypot(a.x + t * dx - reef.x, a.z + t * dz - reef.z) > reef.radius;
  });
}
export function traceRadio(buoys: Point[], ferry: Point, chart: Crossing, traffic?: Reef) {
  const nodes = [tower, ...buoys, ferry],
    reached = new Set([0]),
    queue = [0],
    edges: [number, number][] = [];
  // The ferry is a receiver. It cannot relay the signal back to another buoy.
  for (let at = 0; at < queue.length; at++) {
    const from = queue[at];
    for (let to = 1; to < nodes.length; to++) {
      if (reached.has(to) || !radioPath(nodes[from], nodes[to], chart, traffic)) continue;
      reached.add(to);
      edges.push([from, to]);
      if (to < nodes.length - 1) queue.push(to);
    }
  }
  return { nodes, reached, edges, received: reached.has(nodes.length - 1) };
}
// Prefer a viable path to a closer transmitter behind a reef. Only diagnose
// the coaster if removing it would restore this link, never a reef-blocked one.
export function probeLink(signal: ReturnType<typeof traceRadio>, target: Point, chart: Crossing, traffic?: Reef) {
  const sources = [...signal.reached]
    .filter((n) => n < signal.nodes.length - 1)
    .map((n) => ({ n, source: signal.nodes[n], gap: distance(signal.nodes[n], target) }))
    .sort((a, b) => a.gap - b.gap);
  const clear = sources.find(({ source }) => radioPath(source, target, chart, traffic));
  if (clear) return { ...clear, condition: 'clear' as const };
  const shadow = traffic && sources.find(({ source }) => radioPath(source, target, chart));
  if (shadow) return { ...shadow, condition: 'coaster' as const };
  const nearest = sources[0];
  return { ...nearest, condition: nearest.gap > chart.range ? 'range' as const : 'reef' as const };
}

export class Watch {
  level: number;
  mode: Mode = 'title';
  boat: Point = { x: -17, z: 3 };
  velocity: Point = { x: 0, z: 0 };
  ferry: Point = { x: 19, z: 3 };
  heading = Math.PI / 2;
  ferryHeading = 0;
  buoys: Point[] = [];
  elapsed = 0;
  confirmation = 0;
  crewReady = false;
  firstRelayAt: number | null = null;
  receivedAt: number | null = null;
  trafficObstructedAt: number | null = null;
  calledAt: number | null = null;
  hornCooldown = 0;
  bumps = 0;
  bumpCooldown = 0;
  message = '';
  messageUntil = 0;
  constructor(level = 0) {
    this.level = level;
  }
  get chart() {
    return crossings[this.level];
  }
  get traffic(): Reef | undefined {
    return trafficAt(this.level, this.elapsed);
  }
  get signal() {
    return traceRadio(this.buoys, this.ferry, this.chart, this.traffic);
  }
  get timeLeft() {
    return Math.max(0, this.chart.seconds - this.elapsed);
  }
  get nearestBuoy() {
    return this.buoys.findIndex((b) => distance(b, this.boat) < 2.25);
  }
  start() {
    this.mode = 'playing';
    this.crewReady = !this.chart.needsLookout;
  }
  say(text: string) {
    this.message = text;
    this.messageUntil = this.elapsed + 3.5;
  }
  buoy() {
    if (this.mode !== 'playing') return;
    const nearby = this.nearestBuoy;
    if (nearby >= 0) {
      this.buoys.splice(nearby, 1);
      if (!this.signal.received) this.confirmation = 0;
      this.say('Buoy recovered');
      return;
    }
    if (this.buoys.length >= this.chart.inventory) {
      this.say('Rack empty. Sail back to a buoy to lift it.');
      return;
    }
    this.buoys.push({ ...this.boat });
    const signal = this.signal;
    if (signal.reached.has(this.buoys.length)) {
      this.firstRelayAt ??= this.elapsed;
      this.say('Buoy on air');
      return;
    }
    const { condition } = probeLink(signal, this.boat, this.chart, this.traffic);
    if (condition === 'coaster') this.say('Buoy offline. The coaster blocks a clear radio path.');
    else if (condition === 'reef')
      this.say('Buoy offline. A reef blocks the link. Move it around the rock.');
    else this.say('Buoy offline. Move it closer to the last transmitter on air.');
  }
  horn() {
    if (this.mode !== 'playing' || this.hornCooldown > 0) return false;
    this.hornCooldown = 1.6;
    if (distance(this.boat, this.ferry) > hornRange) this.say('No reply. Sound the horn alongside the ferry.');
    else {
      if (!this.crewReady) this.calledAt = this.elapsed;
      this.crewReady = true;
      this.say(
        this.signal.received
          ? 'Deckhand answers the warning'
          : 'Crew standing by. No radio warning aboard.',
      );
    }
    return true;
  }
  step(dt: number, steer: Point) {
    if (this.mode === 'returning') {
      const d = distance(this.ferry, berth);
      if (d < 0.16) {
        this.mode = 'won';
        return;
      }
      const course = Math.atan2(berth.x - this.ferry.x, -(berth.z - this.ferry.z));
      const turn = Math.atan2(
        Math.sin(course - this.ferryHeading),
        Math.cos(course - this.ferryHeading),
      );
      this.ferryHeading += Math.sign(turn) * Math.min(Math.abs(turn), dt * 1.85);
      const forward = Math.min(d, dt * (1.5 + 2.5 * Math.max(0, Math.cos(turn))));
      this.ferry.x += Math.sin(this.ferryHeading) * forward;
      this.ferry.z -= Math.cos(this.ferryHeading) * forward;
      return;
    }
    if (this.mode !== 'playing') return;
    dt = Math.min(dt, this.timeLeft);
    this.elapsed += dt;
    let skipped = false;
    this.hornCooldown = Math.max(0, this.hornCooldown - dt);
    this.bumpCooldown = Math.max(0, this.bumpCooldown - dt);
    const strength = Math.max(1, Math.hypot(steer.x, steer.z)),
      ease = 1 - Math.exp(-dt * 4.6);
    const current = this.chart.tide * Math.sin(this.elapsed * 0.32 + this.boat.z * 0.2);
    this.velocity.x += ((steer.x / strength) * 7.6 + current - this.velocity.x) * ease;
    this.velocity.z += ((steer.z / strength) * 7.6 + current * 0.35 - this.velocity.z) * ease;
    this.boat.x = Math.max(-25, Math.min(25, this.boat.x + this.velocity.x * dt));
    this.boat.z = Math.max(-12, Math.min(13, this.boat.z + this.velocity.z * dt));
    if (Math.hypot(this.velocity.x, this.velocity.z) > 0.65) {
      const target = Math.atan2(this.velocity.x, -this.velocity.z);
      this.heading +=
        Math.atan2(Math.sin(target - this.heading), Math.cos(target - this.heading)) *
        (1 - Math.exp(-dt * 7));
    }
    const traffic = this.traffic;
    const obstacles = [
      ...this.chart.reefs,
      { ...tower, radius: 2.8 },
      { ...haven, radius: 2.3 },
      ...(traffic ? [traffic] : []),
    ];
    for (const r of obstacles) {
      const d = distance(this.boat, r),
        safe = r.radius + 0.65;
      if (d >= safe) continue;
      const nx = (this.boat.x - r.x) / (d || 1),
        nz = (this.boat.z - r.z) / (d || 1);
      this.boat.x = r.x + nx * safe;
      this.boat.z = r.z + nz * safe;
      if (this.bumpCooldown <= 0 && Math.hypot(this.velocity.x, this.velocity.z) > 2) {
        this.bumps++;
        this.elapsed = Math.min(this.chart.seconds, this.elapsed + 2);
        skipped = true;
        this.bumpCooldown = 2;
        this.say(
          r === traffic ? 'Give the coaster room · 2 seconds lost' : 'Grounded on rock · 2 seconds lost',
        );
      }
      this.velocity = { x: 0, z: 0 };
    }
    const t = Math.min(1, this.elapsed / this.chart.seconds);
    this.ferry = ferryAt(this.chart, this.elapsed);
    this.ferryHeading = Math.atan2(1.4 * Math.PI * 2 * Math.cos(t * Math.PI * 2), -7);
    const signal = this.signal;
    if (signal.reached.size > 1) this.firstRelayAt ??= this.elapsed;
    if (signal.received) this.receivedAt ??= this.elapsed;
    else if (
      this.level === 1 && this.trafficObstructedAt === null && this.buoys.length > 1 &&
      traceRadio(this.buoys, this.ferry, this.chart).received
    ) this.trafficObstructedAt = this.elapsed;
    // A collision advances the watch by two unobserved seconds. Reacquire
    // rather than counting across a gap in the delivery record.
    this.confirmation = !skipped && signal.received && this.crewReady ? this.confirmation + dt : 0;
    if (this.confirmation >= replySeconds - 1e-9) this.mode = 'returning';
    else if (this.timeLeft <= 0) this.mode = 'lost';
  }
}
