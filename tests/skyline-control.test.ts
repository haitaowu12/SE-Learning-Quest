import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  advance,
  blank,
  evidence,
  initial,
  loadTrain,
  parse,
  record,
  routeBlock,
  run,
  shifts,
  sum,
} from '../src/skyline/control/model.ts';
import type { Action, Order, Shift } from '../src/skyline/control/model.ts';

const north: Order = { side: 'North', route: 'Bridge', priority: false };
const south: Order = { ...north, side: 'South' };
const loop: Order = { ...south, route: 'Loop' };
// Uppercase uses the bridge. Lowercase uses the loop. ! moves ferry transfers ahead.
function script(m: Shift, text: string) {
  const commands: Action[] = [];
  let priority = false;
  for (const t of text) {
    if (t === '!') {
      priority = true;
      continue;
    }
    commands.push(
      t === '.'
        ? null
        : {
            side: t.toUpperCase() === 'N' ? 'North' : 'South',
            route: t === t.toUpperCase() ? 'Bridge' : 'Loop',
            priority,
          },
    );
    priority = false;
  }
  while (commands.length < m.duration) commands.push(null);
  return commands;
}

test('Bridge Control: minimum separation and train circulation independently constrain dispatch', () => {
  const m = shifts[0],
    start = initial(m);
  const one = advance(m, start, north);
  assert.equal(start.queue.length, 2);
  assert.equal(one.rides[0].arrive, 3);
  assert.equal(one.rides[0].ready, 5);
  assert.throws(() => advance(m, one, south), /Free 08:02/);
  assert.throws(() => advance(m, one, loop), /No permits/);
  const two = run(m, [north, null, south, null]);
  assert.equal(routeBlock(m, two, 'Bridge'), null);
  assert.throws(() => advance(m, two, north), /No set/);
  assert.equal(advance(m, advance(m, two, null), north).rides[2].set, 0);
});

test('Bridge Control: a protected work window includes overlap and admits a boundary handback', () => {
  const m = shifts[2];
  const block = (t: number) => routeBlock(m, run(m, Array(t).fill(null)), 'Bridge');
  assert.equal(block(2), null);
  for (let i = 3; i < 10; i++) assert.equal(block(i), 'Work to 13:10');
  assert.equal(block(10), null);
  const state = run(m, [north, null, south, loop]);
  assert.equal(state.permits, 1);
  assert.equal(state.rides[2].ready, 10);
  assert.equal(routeBlock(m, state, 'Loop'), 'Free 13:06');
  assert.equal(routeBlock(m, run(m, [north, null, south, loop, null, null]), 'Loop'), null);
});

test('Bridge Control: protecting ferry riders splits a wave and keeps the remaining riders in order', () => {
  const q = run(shifts[3], [null]).queue;
  const normal = loadTrain(q, 'North', false),
    protectedLoad = loadTrain(q, 'North', true);
  assert.deepEqual(
    normal.load.map((w) => [w.count, w.due]),
    [[12, 10]],
  );
  assert.deepEqual(
    protectedLoad.load.map((w) => [w.count, w.due]),
    [
      [8, 5],
      [4, 10],
    ],
  );
  assert.deepEqual(
    protectedLoad.queue.map((w) => [w.side, w.count]),
    [
      ['North', 8],
      ['South', 12],
    ],
  );
  assert.equal(sum(q), 32);
});

test('Bridge Control: five shifts reachable and passenger conservation holds at every boundary', () => {
  const cases = [
    ['N.S..N.S', 42, 22, 20, 0],
    ['S.N..N.S', 48, 24, 24, 0],
    ['N.Ss..n...S', 58, 22, 36, 0],
    ['NsN..!S.S.N', 60, 28, 32, 16],
    ['S.!N.Ns..n.S.N..S', 88, 44, 44, 16],
  ] as const;
  for (const [i, [plan, total, north, south, ferry]] of cases.entries()) {
    const m = shifts[i],
      actions = script(m, plan);
    for (let t = 0; t <= m.duration; t++) {
      const state = run(m, actions.slice(0, t)),
        e = evidence(m, state);
      assert.equal(e.total + e.late + e.riding + e.pending + e.due, sum(m.waves));
      assert.ok(state.rides.every((r) => r.count <= 12 && r.count > 0));
      if (t < m.duration) assert.equal(e.pass, false);
      else assert.deepEqual([e.total, e.north, e.south, e.ferry, e.pass], [total, north, south, ferry, true]);
    }
  }
});

test('Bridge Control: an acceptable total can still leave North below its own service floor', () => {
  const m = shifts[4],
    p = run(m, script(m, 'S.!N.S.n..nS..N.S')),
    e = evidence(m, p);
  assert.equal(e.total, 80);
  assert.equal(e.ferry, 16);
  assert.deepEqual([e.north, e.south, e.pass], [36, 44, false]);
});

test('Bridge Control: a one-minute downstream check can break acceptance without changing train times', () => {
  const m = shifts[0],
    p = run(m, script(m, 'N.S..N.S'));
  assert.equal(evidence(m, p).total, 42);
  assert.equal(evidence(m, p, true).total, 34);
  assert.equal(evidence(m, p, true).pass, false);
  assert.deepEqual(
    p.rides.map((r) => r.arrive),
    [3, 5, 8, 10],
  );
});

test('Bridge Control: a replay branch retains the completed reference and rejects impossible save data', () => {
  const m = shifts[0],
    actions = script(m, 'N.S..N.S');
  const won = record(blank(), actions),
    edit = record(won, actions.slice(0, 3));
  const saved = parse(JSON.stringify(edit));
  assert.deepEqual(saved.records[0].previous, actions);
  assert.deepEqual(saved.records[0].best, actions);
  assert.equal(saved.records[0].orders.length, 3);
  for (const orders of [
    [north, south],
    [null, 0],
    Array(m.duration + 1).fill(null),
    [{ ...north, side: 'West' }],
  ]) {
    const copy = blank();
    copy.records[0].orders = orders;
    assert.throws(() => parse(JSON.stringify(copy)));
  }
  const invalid = blank();
  invalid.records[0].best = script(m, '...');
  assert.throws(() => parse(JSON.stringify(invalid)));
});
