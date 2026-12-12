import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  fresh,
  compare,
  result,
  replay,
  valid,
  frame,
  mark,
  lock,
  testPair,
  events,
  sailing,
  last,
  start,
  gate,
  first,
} from '../src/night/case/model.ts';
import type { Sensor, State } from '../src/night/case/model.ts';
test('The Ninth Light • compare raw frames to the Skyline rehearsal at handoff boundaries', () => {
  assert.deepEqual(events, [540, 548, 573, 601, 610, 615]);
  assert.deepEqual(frame(gate), { card: 8, deck: 0, lift: 0, lit: true, signal: 8 });
  assert.equal(frame(first.ready - 1).deck, 0);
  assert.equal(frame(first.ready).deck, 4);
  assert.equal(frame(sailing).deck, 4);
  assert.equal(frame(last.ready).deck, 4);
  assert.equal(frame(last.ready).lift, 4);
  assert.equal(frame(sailing, 5, 'deck').deck, 8);
});
test('The Ninth Light • require clock alignment, three time-specific observations and two separate reruns', () => {
  const seed = fresh(null);
  assert.equal(lock(seed), seed);
  const film = lock({ ...seed, correction: -7 });
  assert.equal(film.step, 'film');
  const pinned = [start, gate, sailing].reduce(mark, film);
  assert.equal(compare(pinned), pinned);
  assert.equal(mark(pinned, last.ready), pinned);
  const bench = compare(mark(mark(pinned, start), last.ready));
  assert.equal(bench.step, 'test');
  assert.equal(testPair({ ...bench, move: 5 }).step, 'test');
  const pass = testPair({ ...bench, move: 5, wire: 'deck' });
  assert.equal(result(pass, null), null);
  for (const proof of ['gate', 'deck'] as const) {
    const final = { ...pass, witness: proof };
    assert.deepEqual(result(final, null), { late: 5, proof });
    for (const patch of [
      { pins: [548, 610, 614] },
      { pins: [548, 610, 610] },
      { correction: 0 },
      { wire: 'lift' },
      { tested: false },
      { move: 6 },
      { witness: 'Pine' },
      { at: 999 },
      { step: 'film' },
      { move: 4.5 },
    ]) {
      assert.equal(valid({ ...final, ...patch }, null), false);
      assert.equal(result({ ...final, ...patch } as State, null), null);
    }
  }
  for (const state of [seed, film, pinned, bench, pass])
    assert.equal(valid(JSON.parse(JSON.stringify(state)), null), true);
});
test('The Ninth Light • only the minimum truthful repair works over all 27 combinations', () => {
  const wins = [];
  for (const sensor of ['gate', 'lift', 'deck'] as Sensor[])
    for (let move = 0; move <= 8; move++) {
      const r = replay(move, sensor);
      if (r.pass) wins.push({ sensor, move });
      assert.equal(r.before.deck, 4);
      assert.equal(r.after.deck, move < 5 ? 4 : 8);
      assert.equal(r.after.falseAt !== undefined, sensor === 'gate');
    }
  assert.deepEqual(wins, [{ sensor: 'deck', move: 5 }]);
});
