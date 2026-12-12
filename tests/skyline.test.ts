import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  blank,
  change,
  covers,
  initial,
  parseProgress,
  runTrial,
  shifts,
  sign,
  simulate,
  validPlan,
} from '../src/skyline/service.ts';

test('Skyline: the published timetable misses two riders even though the train is punctual', () => {
  const original = simulate(0, initial, 'regular');
  assert.deepEqual(
    original.parties.map((g) => g.ready),
    [53, 67],
  );
  assert.deepEqual(
    [original.departure, original.aboard, original.margin, original.passed],
    [60, 4, -7, false],
  );
  const hold = simulate(0, { ...initial, hold: 10 }, 'regular');
  assert.deepEqual([hold.aboard, hold.margin, hold.passed], [6, 3, true]);
});

test('Skyline: faster individual trip can finish later, and the onward bus still counts', () => {
  const p = { early: 10, hold: 0, route: 1 };
  const express = simulate(1, p, 'concert');
  const twin = simulate(1, { ...p, route: 2 }, 'concert');
  assert.deepEqual(
    express.parties.map((g) => g.ready),
    [43, 45, 69],
  );
  assert.deepEqual(
    twin.parties.map((g) => g.ready),
    [43, 57, 57],
  );
  const over = simulate(1, { early: 0, hold: 20, route: 2 }, 'concert');
  assert.deepEqual([over.aboard, over.bus, over.passed], [8, false, false]);
});

test('Skyline: every feasible configuration matches a separate last-arrival table', () => {
  // Relative time of the final step-free pair, derived from the authored journeys.
  const arrivals = {
    regular: [42, 30],
    concert: [66, 54, 42],
    late: [66, 54, 42, 48, 48],
    outage: [Infinity, Infinity, Infinity, 48, 48],
    ice: [66, 54, 42, Infinity, 54],
  };
  const wins = [0, 0, 0, 0];
  let designs = 0,
    runs = 0;
  shifts.forEach((sh, i) => {
    for (const early of [0, 10, 20])
      for (const hold of [0, 10, 20])
        for (let route = 0; route < sh.options; route++) {
          const plan = { early, hold, route };
          const cost = (early + hold) / 10 + [0, 2, 2, 2, 3][route];
          if (cost > [2, 4, 4, 6][i]) {
            assert.equal(validPlan(sh, plan), false);
            continue;
          }
          designs++;
          for (const c of sh.tests) {
            assert.notEqual(c, 'combined');
            const last = 25 - early + (c === 'late' ? 10 : 0) + arrivals[c as keyof typeof arrivals][route];
            const out = simulate(i, plan, c);
            runs++;
            assert.equal(out.last, Number.isFinite(last) ? last : null);
            assert.equal(out.passed, last <= 60 + hold && (i === 0 || hold <= 10));
            assert.equal(
              out.parties.reduce((n, g) => n + g.count, 0),
              out.total,
            );
          }
          if (covers(i, { plan, trials: sh.tests })) wins[i]++;
        }
  });
  assert.deepEqual({ designs, runs, wins }, { designs: 93, runs: 202, wins: [6, 6, 2, 1] });
});

test('Skyline: tests are bound to the plan, repeat tests cannot replace a missing case', () => {
  let s = blank();
  assert.equal(sign(s), s);
  s = sign(runTrial(change(s, { ...initial, hold: 10 }), 'regular'));
  s = sign(runTrial(change(s, { route: 2, early: 0, hold: 10 }), 'concert'));
  s = runTrial(runTrial(s, 'concert'), 'concert');
  assert.equal(sign(s), s);
  assert.equal(change(s, { ...s.work.plan }), s);
  s = change(s, { early: 10, hold: 10, route: 2 });
  assert.deepEqual(s.previous?.trials, ['concert']);
  assert.deepEqual(s.work.trials, []);
  s = runTrial(s, 'late');
  assert.equal(sign(s), s);
  s = sign(runTrial(s, 'concert'));
  s = change(s, { route: 4, early: 20, hold: 10 });
  for (const c of ['ice', 'late', 'outage'] as const) s = runTrial(s, c);
  s = sign(s);
  assert.equal(s.signed.length, 4);
  assert.equal(parseProgress(JSON.stringify(s)).signed.length, 4);
  assert.equal(simulate(3, s.signed[3].plan, 'combined').aboard, 4);
  assert.throws(() =>
    parseProgress(JSON.stringify({ ...s, signed: [{ plan: initial, trials: ['regular'] }] })),
  );
  assert.throws(() =>
    parseProgress(
      JSON.stringify({ ...s, signed: [{ plan: { ...initial, hold: 10 }, trials: ['regular', 'regular'] }] }),
    ),
  );
});

test('Skyline: deny overspend, unknown routes, cases from another shift and partial saves', () => {
  for (const plan of [
    { early: 30, route: 0, hold: 0 },
    { early: 10, route: 1, hold: 0 },
    { ...initial, route: 2 },
    { ...initial, route: -1 },
  ])
    assert.throws(() => simulate(0, plan, 'regular'));
  assert.throws(() => simulate(1, initial, 'combined'));
  assert.throws(() => parseProgress('{"v":1}'));
  assert.throws(() => parseProgress('{"v":2}'));
});
