// Deep Signal. One executable teaching model. All distances, costs and times are fictional.
export const parts = {
  eye: {
    name: 'Survey',
    verb: 'Sense',
    options: ['Camera', 'Sonar', 'Both'],
    desc: ['Image · blocked by silt · 4 Wh', 'Echo · confused by rock · 7 Wh', 'Image + echo · 12 Wh'],
  },
  filter: {
    name: 'Tracker',
    verb: 'Locate',
    options: ['Vision', 'Acoustic', 'Fusion'],
    desc: ['Reads images · 3 Wh', 'Reads echoes · 4 Wh', 'Reads either signal · 7 Wh'],
  },
  helm: {
    name: 'Pilot',
    verb: 'Guide',
    options: ['Ship', 'Onboard'],
    desc: ['Needs the radio link · 1 Wh', 'Can continue by itself · 5 Wh'],
  },
  claw: {
    name: 'Collector',
    verb: 'Recover',
    options: ['Standard', 'Lightweight'],
    desc: ['8 seconds · 8 Wh', '14 seconds · 4 Wh'],
  },
  log: {
    name: 'Recorder',
    verb: 'Report',
    options: ['Stream', 'Store & forward'],
    desc: ['Sends one event live · 1 Wh', 'Queues one event until contact · 4 Wh'],
  },
} as const;
export type Part = keyof typeof parts;
export const ids = Object.keys(parts) as Part[];
export const outputs: Record<Part, string> = {
  eye: 'Scan',
  filter: 'Fix',
  helm: 'Order',
  claw: 'Receipt',
  log: 'Log',
};
export const inputs: Record<Part, string> = {
  eye: 'Sea',
  filter: 'Scan',
  helm: 'Fix',
  claw: 'Order',
  log: 'Event',
};
export type Wire = { from: Part; to: Part };
export type Plant = Record<Part, number>;
export type Design = { parts: Plant; wires: Wire[]; loss: number; blind: number; speed: number };
export const defaults = (): Design => ({
  parts: { eye: 0, filter: 0, helm: 0, claw: 0, log: 0 },
  wires: [
    { from: 'eye', to: 'filter' },
    { from: 'helm', to: 'claw' },
    { from: 'filter', to: 'log' },
  ],
  loss: 0,
  blind: 0,
  speed: 1,
});
export const rules = {
  loss: {
    title: 'Contact lost with a fix',
    values: ['Wait for ship', 'Continue locally', 'Surface'],
    helps: [
      'Wait 45 s before contact returns.',
      'Requires onboard guidance. Radio stays down until surfacing.',
      'Come home empty.',
    ],
  },
  blind: {
    title: 'No trustworthy fix',
    values: ['Search again', 'Surface empty'],
    helps: ['Spend 50 s searching, then return.', 'Return without touching the seabed.'],
  },
  speed: {
    title: 'Cruise setting',
    values: ['Quiet', 'Trim', 'Sprint'],
    helps: [
      '36 s each way · 12 Wh per leg',
      '26 s each way · 20 Wh per leg',
      '19 s each way · 33 Wh per leg',
    ],
  },
};
export const seas = {
  clear: ['Lagoon', 'Clear water and an open radio link.'],
  murk: ['Silt', 'The camera sees only suspended sand.'],
  shadow: ['Radio shadow', 'Contact drops after the fix. It returns after a 45 s wait or at the surface.'],
  cliff: ['Rock wall', 'A reflected echo gives a false position. The camera can see the pod.'],
  flow: ['Rip current', 'Silt clouds the target. The return leg takes 12 s and 8 Wh more.'],
  dark: [
    'Blackout',
    'Silt and rock echoes together. Neither sensor can locate the pod. Return empty within 65 s.',
  ],
} as const;
export type Sea = keyof typeof seas;
export type Chapter = {
  name: string;
  topic: string;
  request: string;
  hint: string;
  learn: string;
  seas: Sea[];
  budget: number;
  limit: number;
  tools: Part[];
};
export const chapters: Chapter[] = [
  {
    name: 'A missing signal',
    topic: 'Interfaces',
    request: 'Bring back the lost research pod. The tracker can see it. Can the pilot?',
    hint: 'Select the Tracker output, then the Pilot input. Or drag the cable between them.',
    learn:
      'A working sensor and a working pilot still need an interface. The fix is the information crossing that boundary.',
    seas: ['clear'],
    budget: 100,
    limit: 100,
    tools: [],
  },
  {
    name: 'Proof of recovery',
    topic: 'Verification',
    request: 'The crew wants a receipt from the collector. Does your log prove the pod was picked up?',
    hint: 'The recorder accepts either event. Feed it the one that proves the collector closed.',
    learn:
      'A fix proves location. A receipt witnesses collection. A valid data connection can carry the wrong evidence.',
    seas: ['clear'],
    budget: 100,
    limit: 100,
    tools: [],
  },
  {
    name: 'A cloud of sand',
    topic: 'Allocation',
    request:
      'Recover a pod in clear and silty water with one design. Choose hardware for sensing and locating.',
    hint: 'Open Survey and Tracker. Their signals must overlap. A camera loses sight in silt.',
    learn:
      'A function can move to new hardware without changing its purpose. That decision changes the signals its neighbours must accept.',
    seas: ['murk', 'clear'],
    budget: 100,
    limit: 100,
    tools: ['eye', 'filter'],
  },
  {
    name: 'Out of contact',
    topic: 'State transitions',
    request:
      'During a radio outage the ship cannot steer or receive a live receipt. Bring home both the pod and the proof.',
    hint: 'Check the Pilot and Recorder. In Logic, change what the vehicle does when contact drops.',
    learn:
      'Changing the pilot alone leaves a dependency on a live receipt. The control rule and the reporting path both have to survive the outage.',
    seas: ['shadow', 'murk'],
    budget: 100,
    limit: 90,
    tools: ['eye', 'filter', 'helm', 'log'],
  },
  {
    name: 'The deep channel',
    topic: 'Parametric trade',
    request:
      'The rock wall fools sonar. Cover both environments and a strong current. The battery allows 78 Wh and the ship waits 112 s.',
    hint: 'A second sensor helps only if the tracker can use its signal. Balance speed against the collector’s power and time.',
    learn:
      'More sensing changes the energy margin. A slower drive saves charge but a slower collector may then miss the ship. The same equations apply in every view.',
    seas: ['cliff', 'flow', 'shadow'],
    budget: 78,
    limit: 112,
    tools: ids,
  },
  {
    name: 'Bring her home',
    topic: 'Conditional requirements',
    request:
      'The crew changed the contract. With no trustworthy fix, return empty within 65 s. With a fix, all recovery duties remain. A new battery allows 90 Wh.',
    hint: 'Set the no-fix transition in Logic. Then revisit cruise speed and test every condition on the same revision.',
    learn:
      'Returning empty is a failure with an available fix and the required outcome during a blackout. The condition belongs in the requirement and the test.',
    seas: ['dark', 'murk', 'cliff', 'shadow', 'flow'],
    budget: 90,
    limit: 102,
    tools: ids,
  },
];
export const connected = (d: Design, from: Part, to: Part) =>
  d.wires.some((w) => w.from === from && w.to === to);
export function compatible(from: Part, to: Part) {
  return (
    (from === 'eye' && to === 'filter') ||
    (from === 'filter' && (to === 'helm' || to === 'log')) ||
    (from === 'helm' && to === 'claw') ||
    (from === 'claw' && to === 'log')
  );
}
export function connect(d: Design, from: Part, to: Part): Design {
  if (!compatible(from, to) || connected(d, from, to)) return d;
  return { ...d, wires: [...d.wires.filter((w) => w.to !== to), { from, to }] };
}
export const channels = (d: Design) => [1, 2, 3][d.parts.eye] & [1, 2, 3][d.parts.filter];
export function signature(d: Design) {
  return [
    ids.map((id) => d.parts[id]).join(''),
    d.loss,
    d.blind,
    d.speed,
    d.wires
      .map((w) => w.from + '-' + w.to)
      .sort()
      .join('.'),
  ].join('/');
}
export function valid(value: unknown): value is Design {
  const d = value as Design;
  const inRange = (n: number, len: number) => Number.isInteger(n) && n >= 0 && n < len;
  return (
    !!d?.parts &&
    ids.every((id) => inRange(d.parts[id], parts[id].options.length)) &&
    inRange(d.loss, 3) &&
    inRange(d.speed, 3) &&
    inRange(d.blind, 2) &&
    Array.isArray(d.wires) &&
    d.wires.length <= 4 &&
    d.wires.every((w) => w && compatible(w.from, w.to)) &&
    new Set(d.wires.map((w) => w.to)).size === d.wires.length
  );
}
export type Phase = 'Launch' | 'Survey' | 'Locate' | 'Guide' | 'Recover' | 'Return' | 'Dock';
export type Step = { at: number; phase: Phase; message: string; part?: Part; charge: number };
export type Check = { id: string; need: string; observed: string; pass: boolean; via: Part[] };
export function dive(level: number, d: Design, sea: Sea, request?: { limit: number; budget: number }) {
  const chapter = chapters[level];
  if (!chapter?.seas.includes(sea) || !valid(d)) throw Error('Invalid dive');
  const p = d.parts,
    limit = sea === 'dark' ? 65 : (request?.limit ?? chapter.limit),
    budget = request?.budget ?? chapter.budget;
  const leg = [36, 26, 19][d.speed],
    power = [12, 20, 33][d.speed];
  const steps: Step[] = [];
  let at = 0,
    wh = 0,
    issue = '',
    owner: Part | 'logic' | null = null;
  function event(phase: Phase, message: string, part?: Part) {
    steps.push({ at, phase, message, part, charge: wh });
  }
  function gap(message: string, part: Part | 'logic') {
    if (!issue) {
      issue = message;
      owner = part;
    }
  }
  event('Launch', 'Manta leaves the research ship.');
  wh += power;
  at += leg;
  const visibility = sea === 'dark' ? 0 : sea === 'murk' || sea === 'flow' ? 2 : sea === 'cliff' ? 1 : 3;
  const sensed = visibility & [1, 2, 3][p.eye];
  const scan = connected(d, 'eye', 'filter');
  wh += [4, 7, 12][p.eye];
  at += 3;
  event(
    'Survey',
    sensed
      ? ['', 'Image received.', 'Echo received.', 'Image and echo received.'][sensed]
      : 'No usable return.',
    'eye',
  );
  if (!scan) gap('The survey has no cable to the tracker. Connect Scan to Scan.', 'eye');
  else if (!channels(d)) gap('Tracker cannot read the survey format. Match the two instruments.', 'filter');
  else if (!sensed && sea !== 'dark') gap('No usable scan. Try another sensing method.', 'eye');
  wh += [3, 4, 7][p.filter];
  at += 3;
  const fix = !!(scan && channels(d) & visibility);
  event('Locate', fix ? 'Pod located. A fix is available.' : 'No trusted position.', 'filter');
  if (!fix && sensed && scan)
    gap('A useful signal reached the tracker but its decoder ignored it.', 'filter');
  const hasPilot = connected(d, 'filter', 'helm'),
    hasClaw = connected(d, 'helm', 'claw');
  if (!hasPilot) gap('The fix stops at Tracker. Connect its output to Pilot.', 'helm');
  if (!hasClaw) gap('The pilot has no path to the collector. Connect Order to Order.', 'claw');
  let guided = fix && hasPilot,
    offline = sea === 'shadow' && fix,
    attempt = false;
  wh += [1, 5][p.helm];
  if (!fix) {
    if (!d.blind) {
      at += 50;
      wh += 12;
      event('Guide', 'Repeat search used 50 s. No fix.', 'helm');
      if (sea === 'dark')
        gap('Repeating the search consumes the return window. Change the no-fix transition.', 'logic');
    } else event('Guide', 'No fix. Surface without collecting.', 'helm');
  } else if (offline && guided) {
    if (!d.loss) {
      at += 45;
      wh += 9;
      offline = false;
      event('Guide', 'Held for 45 s until the link returned.', 'helm');
    } else if (d.loss === 2) {
      guided = false;
      event('Guide', 'The vehicle turned back on loss of contact.', 'helm');
      gap('This outage still requires recovery. Revisit the loss rule.', 'logic');
    } else if (!p.helm) {
      guided = false;
      event('Guide', 'No local pilot.', 'helm');
      gap('The ship cannot execute a local transition. Allocate an onboard pilot.', 'helm');
    } else event('Guide', 'Autonomous approach under radio silence.', 'helm');
  } else
    event('Guide', guided ? 'A steering order reaches the vehicle.' : 'The pilot received no fix.', 'helm');
  attempt = guided && hasClaw;
  if (attempt) {
    at += p.claw ? 14 : 8;
    wh += p.claw ? 4 : 8;
  }
  event('Recover', attempt ? 'Collector latched. Receipt generated.' : 'Collector stayed open.', 'claw');
  const proving = connected(d, 'claw', 'log');
  const stored = proving && attempt && (!offline || !!p.log);
  const position = !proving && fix && connected(d, 'filter', 'log');
  wh += p.log ? 4 : 1;
  if (level > 0 && attempt && !stored)
    gap(
      !proving
        ? 'The log needs a collection receipt. Connect Collector to Recorder.'
        : 'The receipt was sent during radio silence. Store it until the vehicle surfaces.',
      'log',
    );
  const eventText = stored
    ? offline
      ? 'Receipt held for upload.'
      : 'Receipt delivered.'
    : position
      ? !offline
        ? 'Position logged without a receipt.'
        : p.log
          ? 'Position held for upload.'
          : 'Position lost during radio silence.'
      : 'No receipt sent.';
  event('Return', eventText, 'log');
  const depart = at;
  at += leg + (sea === 'flow' ? 12 : 0);
  wh += power + (sea === 'flow' ? 8 : 0);
  event(
    'Dock',
    wh > budget ? 'Battery depleted before docking.' : stored ? 'Docked. The ship has a receipt.' : 'Docked.',
    'log',
  );
  const docked = wh <= budget,
    collected = attempt && docked;
  // A live upload already reached the ship, even if the return fails.
  const delivered = !offline || (!!p.log && docked);
  const received = stored && delivered;
  const intact = scan && !!channels(d) && hasPilot && hasClaw;
  const checks: Check[] = [];
  function check(id: string, need: string, observed: string, pass: boolean, via: Part[]) {
    checks.push({ id, need, observed, pass, via });
  }
  if (sea === 'dark') {
    check(
      'R5',
      'Surface empty on a joint sensor loss',
      !intact
        ? 'Broken command path'
        : !attempt && docked
          ? 'Empty return'
          : attempt
            ? 'Collected without a fix'
            : 'Battery exhausted',
      !attempt && docked && intact,
      ['eye', 'filter', 'helm', 'claw'],
    );
  } else {
    check(
      'R1',
      'Bring the pod aboard',
      !docked ? 'Stranded' : collected ? 'Pod delivered' : 'Empty return',
      collected,
      ['eye', 'filter', 'helm', 'claw'],
    );
    if (level > 0)
      check(
        'R2',
        'Return proof of collection',
        received
          ? 'Receipt on ship'
          : stored
            ? 'Receipt stranded'
            : proving
              ? 'No receipt'
              : position && delivered
                ? 'Position only'
                : 'Unobserved',
        received,
        ['claw', 'log'],
      );
  }
  check(
    'R3',
    'Dock by ' + limit + ' s',
    at + (docked ? ' s' : ' s planned · stranded'),
    at <= limit && docked,
    ['helm', 'claw'],
  );
  check('R4', 'Use at most ' + budget + ' Wh', wh + ' Wh required', docked, ids);
  if (!docked)
    gap(
      'Planned energy exceeds the battery by ' +
        (wh - budget) +
        ' Wh. Reduce cruise power or equipment demand.',
      'logic',
    );
  if (at > limit)
    gap(
      offline === false && sea === 'shadow' && !d.loss
        ? 'The wait breaks the time limit. Try local guidance through loss of contact.'
        : 'The ship leaves ' +
            (at - limit) +
            ' s before the planned return. Review cruise and collection times.',
      'logic',
    );
  const pass = checks.every((c) => c.pass);
  return {
    level,
    sea,
    steps,
    checks,
    limit,
    budget,
    wh,
    at,
    leg,
    depart,
    attempt,
    fix,
    stored,
    received,
    collected,
    docked,
    pass,
    issue: pass ? '' : issue || 'Review the failed contract.',
    owner: owner as Part | 'logic' | null,
  };
}
export type Dive = ReturnType<typeof dive>;

// This exercise re-runs the equations with a proposed battery, recovery deadline and collector.
// It cannot modify the signed set or use the original results as evidence of the new promise.
export function negotiate(signed: Design, claw: number, budget: number, limit: number) {
  if (
    ![0, 1].includes(claw) ||
    ![81, 82, 83, 84, 85].includes(budget) ||
    ![80, 81, 82, 83, 84].includes(limit)
  )
    throw Error('Invalid offer');
  const design = { ...signed, parts: { ...signed.parts, claw } };
  const cost = budget - 81 + (limit - 80);
  const runs = chapters[5].seas.map((sea) => dive(5, design, sea, { limit, budget }));
  return { design, limit, budget, cost, runs, feasible: cost <= 4 && runs.every((r) => r.pass) };
}
