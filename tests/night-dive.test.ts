import test from 'node:test';
import assert from 'node:assert/strict';
import {
  demand,
  dock,
  fresh,
  order,
  radio,
  replay,
  result,
  rig,
  route,
  spare,
  start,
  undo,
  valid,
} from '../src/night/dive/model.ts';
import type { Input, Order, State } from '../src/night/dive/model.ts';

const gate: Input = { late: 5, proof: 'gate' };
const deck: Input = { late: 5, proof: 'deck' };
const dual: State = { eye: 2, filter: 2, receipt: true, buffer: true, trace: '' };
const sonar: State = { eye: 1, filter: 1, receipt: true, buffer: false, trace: '' };
const direct = 'DDRRDRRDSCULBLLULLUU';
const haul = 'DDRRDDLSCRURRDSCULBLLULLUU';
const viaGate = 'DDDRDSCRURRDSCULBLLULLUU';
const viaDeck = 'DDRRDDLSCRURRDSCULUULLDLLUU';

function play(input: Input, keys: string, s = dual) {
  for (const key of keys) {
    const next = order(s, input, key as Order);
    if (typeof next === 'string') assert.fail((s.trace ?? '') + key + ' • ' + next);
    s = next;
    assert.ok(valid(JSON.parse(JSON.stringify(s)), input));
  }
  return s;
}

test('Sensor, tracker and recorder links predict launch and scan coverage', () => {
  assert.ok(valid(fresh(gate), gate));
  assert.equal(result(fresh(gate), gate), null);
  for (const eye of [0, 1, 2]) {
    for (const filter of [0, 1, 2]) {
      for (const receipt of [false, true]) {
        const s = { ...dual, eye, filter, receipt };
        const echo = eye !== 0 && filter !== 0;
        const image = eye !== 1 && filter !== 1;
        assert.equal(rig(s).reading, (echo ? 2 : 0) + (image ? 1 : 0));
        assert.equal(valid(s, gate), echo && receipt);
        assert.equal(valid({ ...s, trace: null }, gate), true);
      }
    }
  }
  assert.equal(start(dual).charge, 31);
  assert.equal(start({ ...dual, buffer: false }).charge, 34);
  assert.equal(start(sonar).charge, 42);
});

test('A fix expires on motion. The shelf needs an image, the transmitter needs a receipt and a return', () => {
  const atShelf = play(gate, 'DDDRD', sonar);
  assert.equal(typeof order(atShelf, gate, 'S'), 'string');
  const fixed = play(gate, 'DDRRDRRDS');
  assert.equal(replay(fixed, gate)?.fixed, true);
  assert.equal(typeof order(fixed, gate, 'S'), 'string');
  const moved = play(gate, 'UD', fixed);
  assert.equal(typeof order(moved, gate, 'C'), 'string');
  const caught = play(gate, 'C', fixed);
  assert.equal(result(caught, gate), null);
  assert.equal(replay(caught, gate)?.radio, true);
  assert.deepEqual(undo(caught), fixed);
  assert.equal(result(play(gate, 'DDDRDSCULUUU'), gate), null);
});

test('Unassisted current pushes east. Brake is single-use and survives a save or a scan', () => {
  const drifter = play(gate, 'RR');
  assert.equal(replay(drifter, gate)?.at, 3);
  assert.equal(typeof order(drifter, gate, 'L'), 'string');
  const held = play(gate, 'BL', drifter);
  assert.equal(replay(held, gate)?.at, 2);
  assert.equal(replay(held, gate)?.charge, 25);
  assert.equal(replay(held, gate)?.brake, false);
  assert.deepEqual(play(gate, 'DDDRDBSCB'), play(gate, 'DDDRDSC'));
  assert.deepEqual(play(gate, 'RBB'), play(gate, 'R'));
  assert.equal(valid({ ...dual, trace: 'BB' }, gate), false);
});

test('All four salvage outcomes can be earned from either witness post, only at the dock', () => {
  for (const input of [gate, deck])
    for (const buffer of [false, true])
      for (const spare of [false, true]) {
        const s = play(input, spare ? haul : direct, { ...(spare ? dual : sonar), buffer });
        assert.deepEqual(result(s, input), { spare, buffer });
        assert.equal(result(undo(s), input), null);
        assert.equal(typeof order(s, input, 'D'), 'string');
        if (spare) assert.equal(replay(s, input)?.charge, buffer ? 1 : 4);
      }
});

test('Where Sera works changes passable water and minimum power predictions', () => {
  assert.equal(valid({ ...dual, trace: viaGate }, deck), false);
  assert.equal(valid({ ...dual, trace: viaDeck }, gate), false);
  for (const [input, keys, need, both] of [
    [gate, viaGate, 23, 28],
    [deck, viaDeck, 22, 29],
  ] as const) {
    assert.deepEqual(demand(input, start(dual)), { home: 0, need, both });
    const cheapest =
      route(input, dock, spare).directions.join('') +
      'SC' +
      route(input, spare, radio).directions.join('') +
      'SC' +
      route(input, radio, dock).directions.join('');
    for (const trace of [keys, cheapest]) {
      const s = play(input, trace);
      assert.deepEqual(result(s, input), { spare: true, buffer: true });
      assert.equal(replay(s, input)?.charge, 31 - both);
    }
  }
});

test('Invalid saves, impossible movement, spurious awards and dead batteries never earn the radio', () => {
  for (const s of [
    null,
    {},
    false,
    { ...dual, trace: true },
    { ...dual, eye: '2' },
    { ...dual, receipt: 1 },
    { ...dual, trace: haul, spare: true },
    { ...dual, buffer: 0 },
  ])
    assert.equal(valid(s, gate), false);
  for (const trace of ['?', 'L', 'DR', 'S', 'D'.repeat(101), haul + 'U', 'DU' + haul, 'DU'.repeat(16)])
    assert.equal(result({ ...dual, trace }, gate), null);
  assert.equal(valid({ ...dual, trace: 'DU' + haul }, gate), false);
});
