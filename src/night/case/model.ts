import { reference, run } from '../../skyline/finale/model.ts';
import type { Finding } from '../contract.ts';

export type Input = null;
export const rehearsal = run(reference(), 0);
export const { first, last, check, sailing } = rehearsal;
export const start = first.pier;
export const gate = start + check;
export const end = last.ready + 9;
export const skew = 7;
export const events = [start, gate, first.doors, first.ready, sailing, last.ready];
export const clues = [gate, sailing, last.ready];
export const stamp = (time: number) =>
  '20:' +
  String(Math.floor(time / 60)).padStart(2, '0') +
  ':' +
  String(Math.floor(time % 60)).padStart(2, '0');
export type Sensor = 'gate' | 'lift' | 'deck';
export type State = {
  step: 'sync' | 'film' | 'test' | 'post';
  correction: number;
  at: number;
  pins: number[];
  wire: Sensor;
  move: number;
  tested: boolean;
  witness: Finding['proof'] | null;
};
export function fresh(_input: Input): State {
  return {
    step: 'sync',
    correction: 0,
    at: first.doors + 5,
    pins: [],
    wire: 'gate',
    move: 0,
    tested: false,
    witness: null,
  };
}

// "Move" is a controlled counterfactual. It relocates seconds of the eight-second
// pier check to Pine with no effect on the service before arrival at Pier 9.
// No editing of the rehearsal evidence. Boarding at the instant of sailing counts.
export function frame(t: number, move = 0, wire: Sensor = 'gate') {
  const card = t >= gate - move ? rehearsal.people.length : 0;
  const deck = rehearsal.people.filter((r) => r.ready - move <= Math.min(t, sailing)).length;
  const lift = rehearsal.people.filter((r) => r.ready > first.ready && r.ready - move <= t).length;
  const signal = wire === 'gate' ? card : wire === 'deck' ? deck : lift;
  return { card, deck, lift, signal, lit: signal === rehearsal.people.length };
}
export function replay(move: number, wire: Sensor) {
  const days = [0, move].map((n) => {
    const at = frame(sailing, n, wire);
    const falseAt = [gate, first.ready, last.ready]
      .map((v) => v - n)
      .find((t) => {
        const x = frame(t, n, wire);
        return x.lit && x.deck !== rehearsal.people.length;
      });
    return { ...at, falseAt };
  });
  const [before, after] = days;
  const margin = sailing - (last.ready - move);
  const minimal = margin === 0;
  const feedback =
    before.falseAt !== undefined
      ? 'The lamp still tells Kit everyone is aboard at ' +
        stamp(before.falseAt) +
        '. Count where people actually board.'
      : wire === 'lift'
        ? 'The lift sees only four people. It misses everyone who took the stairs.'
        : after.deck < rehearsal.people.length
          ? 'The lamp is honest, but Lio is still ' +
            -margin +
            ' s late. Give the group more time at the pier.'
          : !minimal
            ? 'Everyone made it with ' +
              margin +
              ' s to spare. Pine needs its time back. Can you borrow less?'
            : 'The lamp stays dark on the old crossing and lights for all eight on the new one.';
  return {
    before,
    after,
    margin,
    pass: !before.lit && before.falseAt === undefined && after.lit && after.falseAt === undefined && minimal,
    feedback,
  };
}
export function missing(s: State) {
  if (!s.pins.includes(gate)) return 'Find the instant the Home Light comes on.';
  if (!s.pins.includes(sailing)) return 'Find the instant Mara casts off.';
  if (!s.pins.includes(last.ready)) return 'Find Lio arriving at the end of the ramp.';
  return '';
}
export function note(t: number) {
  if (t === start) return 'The shuttle opens its doors at Pier 9.';
  if (t < gate) return 'The eight makers wait for their tickets to clear.';
  if (t === gate) return 'The gate clears. Kit lights the Home Light on Drift.';
  if (t < first.doors) return 'The makers walk and roll along the upper pier.';
  if (t === first.doors) return 'The group splits. Four take the stairs. Four take the lifts.';
  if (t === sailing - 16) return 'Mara gives a short warning blast. The ferry is still tied up.';
  if (t < first.ready) return 'The two lift cars carry Lio and three friends.';
  if (t === first.ready) return 'Four makers step aboard from the stairs.';
  if (t < sailing) return 'Mara watches four lanterns on her deck.';
  if (t === sailing) return 'One long blast of the horn. The last ferry casts off.';
  if (t < last.ready) return 'The ferry is pulling away.';
  if (t === last.ready) return 'Lio and three friends reach the end of the ramp.';
  return 'Four on the water, four at the pier.';
}
export function correct(s: State) {
  return s.correction + skew === 0;
}
export function lock(s: State): State {
  return s.step === 'sync' && correct(s) ? { ...s, at: start, step: 'film' } : s;
}
export function mark(s: State, t = s.at): State {
  if (s.step !== 'film' || !Number.isInteger(t) || t < start || t > end) return s;
  if (s.pins.includes(t)) return { ...s, pins: s.pins.filter((p) => p !== t) };
  return s.pins.length >= 3 ? s : { ...s, pins: [...s.pins, t].sort((a, b) => a - b) };
}
export function compare(s: State): State {
  return s.step === 'film' && !missing(s) ? { ...s, step: 'test', at: sailing } : s;
}
export function testPair(s: State): State {
  return s.step === 'test'
    ? { ...s, tested: true, step: replay(s.move, s.wire).pass ? 'post' : 'test', at: sailing }
    : s;
}
export function valid(value: unknown, _input: Input): value is State {
  const s = value as State;
  if (
    !s ||
    !Number.isInteger(s.at) ||
    s.at < start ||
    s.at > end ||
    !Number.isInteger(s.correction) ||
    Math.abs(s.correction) > 12 ||
    !Number.isInteger(s.move) ||
    s.move < 0 ||
    s.move > check ||
    !['gate', 'deck', 'lift'].includes(s.wire) ||
    !['sync', 'film', 'test', 'post'].includes(s.step) ||
    !Array.isArray(s.pins) ||
    s.pins.length > 3 ||
    typeof s.tested !== 'boolean' ||
    !(s.witness === null || s.witness === 'deck' || s.witness === 'gate')
  )
    return false;
  for (let i = 0; i < s.pins.length; i++) {
    const t = s.pins[i];
    if (!Number.isInteger(t) || t < start || t > end || (i && t <= s.pins[i - 1])) return false;
  }
  if (s.step !== 'sync' && !correct(s)) return false;
  if (s.step !== 'post' && s.witness !== null) return false;
  if (s.step === 'sync' || s.step === 'film')
    return (
      !s.tested &&
      s.move === 0 &&
      s.wire === 'gate' &&
      (s.step === 'film' || (!s.pins.length && s.at === first.doors + 5))
    );
  if (missing(s) || s.at !== sailing) return false;
  const won = s.tested && replay(s.move, s.wire).pass;
  return (s.step === 'post') === won;
}
export function result(s: State, input: Input): Finding | null {
  return valid(s, input) && s.step === 'post' && s.witness
    ? { late: last.ready - sailing, proof: s.witness }
    : null;
}
