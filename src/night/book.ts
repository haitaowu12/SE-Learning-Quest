import * as quay from './case/model.ts';
import * as dive from './dive/model.ts';
import * as radio from './radio/model.ts';
import * as rail from './rail/model.ts';
import * as watch from './watch/model.ts';
import { boundary } from './watch/margin.ts';
import type { Finding, Salvage, Relay, Service } from './contract.ts';

export type Chapters = [quay.State, dive.State, radio.State, rail.State, watch.State];
export type Run = { act: number; playing: boolean; states: Partial<Chapters> };
export type Book = { v: 1; now: Run; other?: Run; sound: boolean };
export type Outcomes = {
  finding?: Finding;
  salvage?: Salvage;
  relay?: Relay;
  service?: Service;
  ending?: NonNullable<ReturnType<typeof watch.result>>;
};
export const blank = (): Book => ({
  v: 1,
  now: { act: 0, playing: false, states: [quay.fresh(null)] },
  sound: true,
});
export const titles = [
  'The missing four',
  'Below Pier 9',
  'Across the sound',
  'The last train',
  'The Home Light',
  'Drift Island',
];
export function derive(r: Run): Outcomes {
  const [a, b, c, d, e] = r.states;
  const finding = a && r.act >= 1 ? quay.result(a, null) : null;
  if (!finding) return {};
  const salvage = b && r.act >= 2 ? dive.result(b, finding) : null;
  if (!salvage) return { finding };
  const relay = c && r.act >= 3 ? radio.result(c, salvage) : null;
  if (!relay) return { finding, salvage };
  const service = d && r.act >= 4 ? rail.result(d, relay) : null;
  if (!service) return { finding, salvage, relay };
  const complete = { finding, salvage, relay, service };
  const ending = e && r.act >= 5 ? watch.result(e, complete) : null;
  return ending ? { ...complete, ending } : complete;
}
export function validRun(r: Run) {
  if (
    !r ||
    !Number.isInteger(r.act) ||
    r.act < 0 ||
    r.act > 5 ||
    typeof r.playing !== 'boolean' ||
    (r.act === 5 && r.playing) ||
    !Array.isArray(r.states) ||
    r.states.length !== Math.min(r.act + 1, 5)
  )
    return false;
  const [a, b, c, d, e] = r.states;
  if (!quay.valid(a, null)) return false;
  if (r.act === 0) return true;
  const finding = quay.result(a, null);
  if (!finding || !dive.valid(b, finding)) return false;
  if (r.act === 1) return true;
  const salvage = dive.result(b, finding);
  if (!salvage || !radio.valid(c, salvage)) return false;
  if (r.act === 2) return true;
  const relay = radio.result(c, salvage);
  if (!relay || !rail.valid(d, relay)) return false;
  if (r.act === 3) return true;
  const service = rail.result(d, relay);
  if (!service || !watch.valid(e, { finding, salvage, relay, service })) return false;
  return r.act === 4 || !!watch.result(e, { finding, salvage, relay, service });
}
function seed(r: Run, act: number): Run {
  const states = r.states.slice(0, act) as Run['states'];
  const o = derive(r);
  const start = [
    () => quay.fresh(null),
    () => dive.fresh(o.finding!),
    () => radio.fresh(o.salvage!),
    () => rail.fresh(o.relay!),
    () => watch.fresh(),
  ];
  if (act < 5) states[act] = start[act]();
  return { act, playing: false, states };
}
export function update(b: Book, next: Chapters[number], finish = false): Book {
  const { act, playing } = b.now;
  if (!playing || act >= 5) return b;
  const states = [...b.now.states] as Run['states'];
  states[act] = next;
  const now = { act, playing, states };
  if (!validRun(now)) return b;
  if (!finish) return { ...b, now };
  const promoted = { ...now, playing: false, act: act + 1 };
  if (!derive(promoted)[(['finding', 'salvage', 'relay', 'service', 'ending'] as const)[act]]) return b;
  return { ...b, now: seed(promoted, act + 1) };
}
export function fork(b: Book, act: number): Book {
  if (!Number.isInteger(act) || act < 0 || act === 5 || act > b.now.act) return b;
  return { ...b, other: b.now, now: seed(b.now, act) };
}
export function swap(b: Book): Book {
  return b.other ? { ...b, now: b.other, other: b.now } : b;
}
export function decode(raw: string): Book {
  if (raw.length > 100000) throw Error('Record too large');
  const b = JSON.parse(raw) as Book;
  if (
    b?.v !== 1 ||
    typeof b.sound !== 'boolean' ||
    !validRun(b.now) ||
    (b.other !== undefined && !validRun(b.other))
  )
    throw Error('Incomplete crossing');
  return b;
}
type Local = { book: Book; raw: string | null; warning: string };
const key = () => 'asterfall.ninth.v1:' + location.pathname.replace(/\/$/, '');
let memory: Local | undefined;
export function load(): Local {
  if (memory) return memory;
  let raw = null;
  try {
    raw = localStorage.getItem(key());
    return { book: raw === null ? blank() : decode(raw), raw, warning: '' };
  } catch {
    return {
      raw,
      warning:
        raw === null
          ? 'Storage is off. This night lasts until reload.'
          : 'Unreadable record preserved. Your new night lasts until reload.',
      book: blank(),
    };
  }
}
export function save(l: Local, book: Book): Local {
  if (l.book === book) return l;
  let { raw, warning } = l;
  if (!warning)
    try {
      if (localStorage.getItem(key()) !== raw)
        warning = 'Another tab wrote to this story. This version lasts until reload.';
      else {
        const next = JSON.stringify(book);
        localStorage.setItem(key(), next);
        raw = next;
      }
    } catch {
      warning = 'Storage unavailable. This night lasts until reload.';
    }
  const n = { raw, warning, book };
  if (warning) memory = n;
  return n;
}
export function dossier(r: Run) {
  const o = derive(r);
  const a = o.finding,
    b = o.salvage,
    c = o.relay,
    d = o.service,
    e = o.ending;
  return [
    a && [
      'Outcome measure',
      'Sera at the ' + a.proof,
      'Eight gate scans. Four on deck at the horn. Lio arrived ' +
        a.late +
        ' s late. A gate count cannot confirm boarding.',
    ],
    b && [
      'Interface verification',
      (b.spare ? 'Extra cell' : 'No extra cell') + ' · ' + (b.buffer ? 'buffer' : 'live only'),
      (b.spare ? 'Six cells available. ' : 'Five cells available. ') +
        (b.buffer
          ? 'The latch verified capture. A buffer lets the transmitter retry a lost receipt.'
          : 'The latch verified capture. Live delivery still needs a link at that instant.'),
    ],
    c && [
      'Fault tolerance',
      (c.backup ? 'Two paths' : 'One proven path') + ' · ' + c.lag + ' s',
      c.backup
        ? 'With any one relay out, a copy still reached Kit. The routes share both endpoints. Neither test rules out a transmitter failure.'
        : 'A working path in the squall does not prove service with a relay missing. The pier bears ' +
          Math.max(0, c.lag - 4) +
          ' s of extra delay.',
    ],
    d && [
      'Service validation',
      '8 aboard · ' + (d.departure - Math.max(...d.times)) + ' s spare',
      'Lio boarded at ' +
        watch.stamp(d.times[7]) +
        '. The ferry left at ' +
        watch.stamp(d.departure) +
        '. The island bus connection held.',
    ],
    e && [
      'Acceptance evidence',
      watch.stamp(e.litAt) + ' · ' + (e.onTime ? 'by the bell' : 'after the bell'),
      'Kit got proof from ' +
        watch.contacts(o as watch.Inputs)[e.source].name +
        '. The press rejected gate slips, old trips and duplicate names. The last receipt and the last person were ' +
        (e.litAt - Math.max(...d!.times)) +
        ' s apart.',
    ],
  ].filter((entry): entry is string[] => !!entry);
}
export function report(book: Book) {
  function describe(r: Run) {
    const o = derive(r);
    return [
      '## ' + (r.act === 5 ? 'Drift Island' : titles[r.act] + ' in progress'),
      ...dossier(r).map(([name, heading, detail]) => '### ' + name + ' · ' + heading + '\n\n' + detail),
      o.service
        ? '| Maker | Aboard |\n|---|---|\n' +
          o.service.times.map((t, i) => '| ' + watch.makers[i] + ' | ' + watch.stamp(t) + ' |').join('\n')
        : '',
      o.ending
        ? [
            '### Morning experiment',
            'Extra seconds the lift group can absorb with a fresh reading when Lio boards. The sailing time and ticket plan stay fixed.',
            ...Object.entries(watch.contacts(o as watch.Inputs))
              .filter(([, c]) => c.deck && c.enabled)
              .map(([contact, c]) => {
                const max = boundary(o as watch.Inputs, {
                  ...r.states[4]!,
                  contact: contact as watch.Contact,
                });
                return (
                  '- ' + c.name + ' · ' + (max >= 0 ? max + ' s' : 'misses the bell even with no extra delay')
                );
              }),
          ].join('\n')
        : '',
      '### Play record',
      '```json\n' + JSON.stringify({ observations: o, decisions: r.states }, null, 2) + '\n```',
    ]
      .filter(Boolean)
      .join('\n\n');
  }
  return [
    '# The Ninth Light',
    'Fictional teaching exercise · Asterfall Sound. Seconds from 20:00. This discussion record contains simulated observations. It cannot restore play.',
    describe(book.now),
    book.other ? '# Alternate crossing\n\n' + describe(book.other) : '',
    '## Transfer',
    'An island clinic counts invitations as appointments kept. Sketch the event you would trust, a test that could fool it, and the fallback if the link fails. Who could still be missing?',
  ]
    .filter(Boolean)
    .join('\n\n');
}
