import test from 'node:test';
import assert from 'node:assert/strict';
import { Watch, crossings, probeLink, radioPath, traceRadio } from '../src/breakwater/watch.ts';
import { evaluate, firstGap, openWater, original, snapshot, trialDuration } from '../src/breakwater/trials.ts';

test('radio preview diagnoses range, reef and coaster without choosing the nearer blocked hop', () => {
  const chart = crossings[0];
  const target = { x: 3, z: -2 };
  const ferry = { x: 19, z: 3 };
  const west = { x: -8, z: -2 };
  const south = { x: -5, z: 8 };
  const isolated = traceRadio([], ferry, chart);
  assert.equal(probeLink(isolated, target, chart).condition, 'range');
  const blocked = traceRadio([west], ferry, chart);
  assert.equal(probeLink(blocked, target, chart).condition, 'reef');
  const alternate = traceRadio([west, south], ferry, chart);
  assert.deepEqual(probeLink(alternate, target, chart), {
    condition: 'clear', gap: Math.hypot(8, 10), n: 2, source: south,
  });
  const obstacle = { x: -1, z: 3, radius: 1.6, height: 2 };
  assert.equal(probeLink(alternate, target, chart, obstacle).condition, 'coaster');
  assert.equal(probeLink(blocked, target, chart, obstacle).condition, 'reef');
});

test('moving one buoy clears the reef without changing transmitter range or vessel motion', () => {
  const before = original(0);
  const after = original(0);
  after.buoys[1] = { x: 2, z: 4 };
  assert.equal(evaluate(0, before).longest, 0);
  assert.equal(firstGap(0, before, 2)?.condition, 'reef');
  assert.equal(evaluate(0, after).turn, 2);
  assert.equal(firstGap(0, after, 2), null);
  assert.deepEqual(snapshot(0, before, 4).ferry, snapshot(0, after, 4).ferry);
  assert.deepEqual(before, original(0));
  assert.equal(openWater(0, before, after.buoys[1]), true);
  for (const forbidden of [{ x: -2, z: -2 }, before.buoys[0], { x: -23, z: -2 }, { x: 9, z: 14 }])
    assert.equal(openWater(0, before, forbidden), false);
});

test('the coaster interrupts a working path before the two-second requirement', () => {
  const before = original(1);
  const after = original(1);
  after.buoys[3] = { x: 16, z: 12 };
  const run = evaluate(1, before);
  assert.equal(run.turn, null);
  assert.deepEqual(run.bands.map(({ state }) => state), ['ready', 'gap']);
  assert.equal(run.longest, 80 / 60);
  assert.equal(firstGap(1, before, 2)?.condition, 'coaster');
  assert.equal(snapshot(1, before, 0).signal.received, true);
  const blocked = snapshot(1, before, 2);
  assert.equal(blocked.signal.received, false);
  assert.equal(traceRadio(before.buoys, blocked.ferry, crossings[1]).received, true);
  assert.equal(evaluate(1, after).turn, 2);
  assert.equal(evaluate(1, after).longest, trialDuration);
});

test('meeting a reply target need not establish continuous coverage on the same recording', () => {
  const trial = original(1);
  trial.buoys[3].z += 1;
  const marginal = evaluate(1, trial);
  assert.equal(marginal.turn, 2);
  assert.equal(marginal.continuous, false);
  assert.equal(marginal.bands[1].begin, 137 / 60);
  trial.buoys[3].z += 6;
  const sustained = evaluate(1, trial);
  assert.equal(sustained.turn, marginal.turn);
  assert.equal(sustained.continuous, true);
  // The night case distinguishes continuity of radio from presence of the crew.
  assert.equal(evaluate(2, original(2)).continuous, true);
  assert.equal(evaluate(2, original(2)).turn, null);
});

test('a horn at four seconds just meets the six-second trial and a later call misses it', () => {
  const night = original(2);
  for (const call of [null, 2, 4, 5]) {
    const plan = { ...night, call };
    assert.equal(snapshot(2, plan, 5).signal.received, true);
    assert.equal(evaluate(2, plan).turn, call === 2 ? 4 : call === 4 ? 6 : null);
    assert.equal(snapshot(2, plan, 0).ready, false);
    assert.equal(snapshot(2, plan, 2).ready, call === 2);
  }
});

test('the trial predictions match live watch decisions on the same 60 Hz clock', () => {
  for (const level of [0, 1, 2]) {
    for (const changed of [false, true]) {
      const plan = original(level);
      if (changed) {
        if (level === 0) plan.buoys[1].z = 4;
        if (level === 1) plan.buoys[3].z = 12;
        if (level === 2) plan.call = 2;
      }
      const watch = new Watch(level);
      watch.start();
      watch.elapsed = 4;
      watch.buoys = plan.buoys;
      const outcome = evaluate(level, plan);
      for (let tick = 0; tick < 360 && watch.mode === 'playing'; tick++) {
        if (plan.call === tick / 60) {
          watch.boat = { ...watch.ferry };
          watch.horn();
        }
        watch.step(1 / 60, { x: 0, z: 0 });
      }
      assert.equal(watch.mode, changed ? 'returning' : 'playing');
      if (outcome.turn !== null) assert.ok(Math.abs(watch.elapsed - (4 + outcome.turn)) < 1e-8);
    }
  }
});

test('a grounding gap or broken route invalidates pending acknowledgement, even on immediate re-lay', () => {
  const watch = new Watch();
  watch.start();
  watch.buoys = [{ x: -10, z: 3 }, { x: 2, z: 4 }, { x: 12, z: 4 }];
  assert.equal(watch.signal.received, true);
  watch.confirmation = 1.99;
  watch.boat = { x: -2, z: 1.9 };
  watch.velocity = { x: 0, z: -6 };
  watch.step(1 / 60, { x: 0, z: -1 });
  assert.equal(watch.bumps, 1);
  assert.equal(watch.signal.received, true);
  assert.equal(watch.confirmation, 0);
  assert.equal(watch.mode, 'playing');
  watch.confirmation = 1.99;
  watch.boat = { ...watch.buoys[1] };
  watch.buoy();
  assert.equal(watch.signal.received, false);
  watch.buoy();
  assert.equal(watch.signal.received, true);
  assert.equal(watch.confirmation, 0);
});

test('the squall deadline cannot be exceeded to complete a reply', () => {
  const watch = new Watch();
  watch.start();
  watch.buoys = [{ x: -10, z: 3 }, { x: 2, z: 4 }, { x: 12, z: 4 }];
  watch.elapsed = 99.999;
  watch.confirmation = 1.99;
  watch.step(1 / 60, { x: 0, z: 0 });
  assert.equal(watch.elapsed, 100);
  assert.equal(radioPath(watch.buoys[2], watch.ferry, watch.chart), true);
  assert.equal(watch.mode, 'lost');
});
