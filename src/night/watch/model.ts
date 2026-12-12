import { gate, first } from '../case/model.ts';
import type { Finding, Salvage, Relay, Service } from '../contract.ts';
export type Inputs = { finding: Finding; salvage: Salvage; relay: Relay; service: Service };
export const makers = ['Ira', 'Bea', 'Rue', 'Oren', 'Jun', 'Sol', 'Fen', 'Lio'] as const;
export const seals = {
  voyage: ['This trip', 'Keep only records stamped for this sailing.'],
  deck: ['Deck', 'Keep only records witnessed on the ferry.'],
  first: ['First per name', 'Keep the first record for each maker. Punch later copies out.'],
  gate: ['Gate', 'Keep only records witnessed at the pier gate.'],
  eight: ['First eight', 'Stop reading after eight records.'],
  last: ['Last per name', 'Keep the last record for each maker. Punch earlier copies out.'],
} as const;
export type Seal = keyof typeof seals;
export const trials = ['Rehearsal', 'Echo', 'Crossed wires'] as const;
export type Contact = 'spare' | 'queue' | 'sera' | 'skiff';
export type State = {
  line: Seal[];
  tested: number[];
  trial: number;
  contact: Contact;
  at: number;
  sent: boolean;
};
export const fresh = (): State => ({
  line: ['first', 'voyage', 'deck'],
  trial: 0,
  tested: [],
  contact: 'sera',
  at: 580,
  sent: false,
});
export const stamp = (t: number) =>
  '20:' + String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
export type Slip = { who: number; voyage: boolean; deck: boolean; at: number; id: number };
export function punch(list: Slip[], seal: Seal) {
  switch (seal) {
    case 'first':
      return list.filter((x, i) => list.findIndex((y) => x.who === y.who) === i);
    case 'last':
      return list.filter((x, i) => list.findLastIndex((y) => x.who === y.who) === i);
    case 'eight':
      return list.slice(0, 8);
    case 'gate':
      return list.filter((x) => !x.deck);
    default:
      return list.filter((x) => x[seal]);
  }
}
export function pipe(list: Slip[], line: Seal[]) {
  const rows = [list];
  for (const seal of line) rows.push(punch(rows.at(-1)!, seal));
  const holes = rows.at(-1)!;
  const names = [...new Set(holes.map((x) => x.who))];
  return { rows, holes, names, lit: holes.length >= 8 };
}
// Test 1 is yesterday's manifest cut at sailing. Tests 2 and 3 exercise the
// proposed service with real times, repeated records, and mixed dates.
export function trial(input: Inputs, line: Seal[], index: number) {
  const slips: Slip[] = [];
  function add(who: number, at: number, deck = true, voyage = true) {
    slips.push({ who, at, deck, voyage, id: slips.length });
  }
  if (index === 0) {
    makers.forEach((_, i) => add(i, gate, false));
    makers.slice(0, 4).forEach((_, i) => add(i, first.ready));
  } else {
    add(6, 520, true, false);
    add(1, 526, false);
    const earliest = input.service.times.indexOf(Math.min(...input.service.times));
    input.service.times.forEach((at, i) => {
      add(i, at);
      if (i === earliest) add(i, at);
    });
    if (index === 2) {
      add(7, 618, false);
      add(2, 619, true, false);
    }
  }
  const flow = pipe(
    slips.sort((a, b) => a.at - b.at),
    line,
  );
  const count = index === 0 ? 4 : 8;
  const invalid = flow.holes.find((x) => !x.voyage || !x.deck);
  const missing = Array.from({ length: count }, (_, i) => i).filter((i) => !flow.names.includes(i));
  const note = invalid
    ? makers[invalid.who] +
      (!invalid.voyage ? ' has a stamp from a different trip.' : ' is counted at the gate.')
    : flow.holes.length !== flow.names.length
      ? 'A name appears twice. Count people, even when a message repeats.'
      : missing.length
        ? makers[missing[0]] + ' has a deck slip in the raw feed. Look for the punch that removed it.'
        : '';
  return { ...flow, count, note, pass: !note && flow.holes.length === count };
}
export const cleared = (s: State) => trials.every((_, i) => s.tested.includes(i));
export function rearrange(s: State, piece: Seal, to: number): State {
  if (to < 0 || to >= 3 || piece === s.line[to]) return s;
  const line = [...s.line],
    from = line.indexOf(piece);
  if (from >= 0) line[from] = line[to];
  line[to] = piece;
  return { ...s, line, tested: [], sent: false };
}
export function prove(s: State, input: Inputs): State {
  const tested = trial(input, s.line, s.trial).pass ? [...new Set([...s.tested, s.trial])] : s.tested;
  return { ...s, tested };
}
export function contacts(i: Inputs) {
  return {
    spare: {
      name: 'Second route',
      delay: i.relay.lag,
      enabled: i.relay.backup,
      deck: true,
      why: 'Needs a second tested radio path.',
    },
    queue: {
      name: 'Transmitter buffer',
      delay: i.relay.lag + 3,
      enabled: i.salvage.buffer,
      deck: true,
      why: 'Needs the buffer fitted on the dive.',
    },
    sera: {
      name: 'Sera · ' + i.finding.proof,
      delay: 8,
      enabled: true,
      deck: i.finding.proof === 'deck',
      why: 'Sera stayed where you posted her.',
    },
    skiff: {
      name: 'Courier boat',
      delay: 32,
      enabled: true,
      deck: true,
      why: 'Mara sends a signed roll. It arrives after the bell.',
    },
  };
}
export const bell = 620;
export function rescue(input: Inputs, s: State) {
  const { service, relay } = input,
    c = contacts(input)[s.contact],
    lio = service.times[7];
  const eta = s.at + c.delay;
  const close = Math.max(eta, ...service.times.slice(0, 7).map((t) => t + relay.lag));
  const arrived = s.at >= lio;
  const late = s.at > service.departure;
  const data: Slip[] = service.times
    .slice(0, 7)
    .map((t, i) => ({ who: i, at: t + relay.lag, id: i, voyage: true, deck: true }));
  if (c.enabled && !late && (arrived || !c.deck))
    data.push({ who: 7, at: eta, deck: c.deck, voyage: true, id: 7 });
  const process = pipe(
    data.sort((x, y) => x.at - y.at),
    s.line,
  );
  const pass = process.lit && process.names.length === 8;
  const note = !c.enabled
    ? c.why
    : late
      ? 'Mara already cast off. Take the reading by ' + stamp(service.departure) + '.'
      : !c.deck
        ? 'Sera saw Lio enter the gate. Your deck punch rejects that record.'
        : !arrived
          ? 'Lio was still on the pier. The reading was ' + (lio - s.at) + ' s early.'
          : close > bell
            ? 'Kit waited for proof. The bell rang ' + (close - bell) + ' s before she could light the lamp.'
            : 'Eight verified names. The Home Light can shine.';
  return { pass, eta, close, lio, note, process, onTime: pass && close <= bell };
}
export function valid(v: unknown, input: Inputs): v is State {
  const s = v as State;
  return (
    !!s &&
    Array.isArray(s.line) &&
    s.line.length === 3 &&
    s.line.every((k) => typeof k === 'string' && Object.hasOwn(seals, k)) &&
    new Set(s.line).size === 3 &&
    Array.isArray(s.tested) &&
    s.tested.length <= 3 &&
    new Set(s.tested).size === s.tested.length &&
    s.tested.every((i) => [0, 1, 2].includes(i) && trial(input, s.line, i).pass) &&
    [0, 1, 2].includes(s.trial) &&
    typeof s.contact === 'string' &&
    Object.hasOwn(contacts(input), s.contact) &&
    contacts(input)[s.contact].enabled &&
    Number.isInteger(s.at) &&
    s.at >= 0 &&
    s.at <= 620 &&
    typeof s.sent === 'boolean' &&
    (!s.sent || cleared(s))
  );
}
export function result(s: State, i: Inputs) {
  if (!valid(s, i) || !cleared(s) || !s.sent) return null;
  const r = rescue(i, s);
  return r.pass ? { onTime: r.onTime, litAt: r.close, source: s.contact, slack: bell - r.close } : null;
}
