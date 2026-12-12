import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  add,
  barrier,
  fresh,
  record,
  outage,
  probe,
  result,
  shorten,
  spent,
  trace,
  trial,
  tune,
  valid,
} from '../src/night/radio/model.ts';
import type { Input, State } from '../src/night/radio/model.ts';

const base = { spare: false, buffer: false };
const fast = (): State => ({
  lines: [['D', 'E', 'Drift'], []],
  slots: { D: 1, E: 2 },
  tested: ['clear', 'squall'],
});
const protectedRoute = (): State => ({
  lines: [
    ['H', 'I', 'Drift'],
    ['A', 'B', 'C', 'Drift'],
  ],
  slots: { H: 1, I: 3, A: 1, B: 3, C: 1 },
  tested: ['clear', 'squall', 'cut'],
});
for (const spare of [false, true])
  for (const buffer of [false, true]) {
    const input = { spare, buffer };
    test('Each salvage loadout supports both a sprint and a blackout design ' + JSON.stringify(input), () => {
      const quick = fast();
      assert.deepEqual(result(quick, input), { lag: 3, backup: false });
      assert.deepEqual(result(record(quick, input, 'cut'), input), { lag: 3, backup: false });
      assert.ok(outage(quick, input).every((x) => !x.pass));
      const resilient = protectedRoute();
      assert.deepEqual(result(resilient, input), { lag: 7, backup: true });
      assert.deepEqual(
        outage(resilient, input).map((x) => x.lag),
        [7, 7, 5, 5, 5],
      );
      assert.equal(spent(resilient), 5);
      assert.deepEqual(result({ ...resilient, tested: ['clear', 'squall'] }, input), {
        lag: 5,
        backup: false,
      });
    });
  }

test('An extra cell buys a five-second worst case, even without a deck recorder', () => {
  const upgraded = fast();
  upgraded.lines[1] = ['H', 'I', 'Drift'];
  upgraded.slots = { ...upgraded.slots, H: 1, I: 3 };
  upgraded.tested.push('cut');
  assert.equal(spent(upgraded), 6);
  assert.equal(result(upgraded, base), null);
  assert.deepEqual(result(upgraded, { ...base, spare: true }), { lag: 5, backup: true });
});

test('Buffer retries after a cycle, recovering a float line in a squall', () => {
  const wet: State = {
    lines: [['F', 'J', 'G', 'Drift'], []],
    slots: { F: 1, J: 2, G: 3 },
    tested: ['clear', 'squall'],
  };
  const recorder: Input = { ...base, buffer: true };
  assert.equal(trace(wet, base, 0, false).lag, 4);
  assert.equal(trace(wet, base, 0, true).failed, 'F');
  assert.equal(result(wet, base), null);
  assert.deepEqual(result(wet, recorder), { lag: 8, backup: false });
  wet.lines[1] = ['H', 'I', 'Drift'];
  wet.slots = { ...wet.slots, H: 1, I: 3 };
  wet.tested.push('cut');
  assert.equal(probe(wet, base, 'cut', 'H').lag, null);
  assert.equal(trial(wet, base, 'cut').pass, false);
  assert.deepEqual(result(wet, base), { lag: 5, backup: false });
  assert.deepEqual(result(wet, recorder), { lag: 8, backup: true });
});

test('Clock choices shift arrivals, tests unlock in order and edits expire evidence', () => {
  let s = fresh(base);
  for (const id of ['H', 'I', 'Drift'] as const) s = add(s, base, 0, id);
  assert.equal(probe(s, base, 'clear').lag, 10);
  s = record(s, base, 'clear');
  assert.equal(record(s, base, 'squall'), s);
  const t = tune(tune(s, 'H', 1), 'I', 3);
  assert.deepEqual(s.tested, ['clear']);
  assert.deepEqual(t.tested, []);
  assert.equal(trace(t, base, 0, false).lag, 5);
  const an = record(record(t, base, 'clear'), base, 'squall');
  assert.deepEqual(result(an, base), { lag: 5, backup: false });
  assert.deepEqual(add(an, base, 1, 'A').tested, []);
  assert.deepEqual(shorten(an, 0, 1), { lines: [['H'], []], slots: { H: 1 }, tested: [] });
  assert.equal(result(tune(an, 'I', 2), base), null);
});

test('Infeasible geometry, stale evidence and fabricated sites cannot enter a save', () => {
  assert.match(barrier('D', 'H')!, /headland/);
  assert.match(barrier('Pier', 'Drift')!, /range/);
  for (const lines of [
    [['D', 'H'], []],
    [['Drift'], []],
    [['A', 'B', 'A'], []],
    [['F'], ['F']],
    [['H', 'I', 'Drift', 'G'], []],
    [['X'], []],
  ])
    assert.ok(!valid({ ...fresh(base), lines }, base));
  for (const tested of [['cut'], ['squall'], ['clear', 'cut'], ['clear', 'clear']])
    assert.ok(!valid({ ...fast(), tested }, base));
  for (const slots of [{ H: 2 }, { D: 4 }, { D: 1.5 }, []]) assert.ok(!valid({ ...fast(), slots }, base));
  assert.ok(!valid({ ...protectedRoute(), slots: {} }, base));
});
