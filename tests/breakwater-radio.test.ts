import test from 'node:test';
import assert from 'node:assert/strict';
import { Watch, crossings, radioPath, traceRadio } from '../src/breakwater/watch.ts';

test('a rock blocks a short radio hop until a buoy gives it a clear path around the headland', () => {
  const chart = crossings[0];
  const west = { x: -9, z: -2 };
  const east = { x: 4, z: -2 };
  assert.equal(radioPath(west, east, chart), false);
  const ferry = { x: 16, z: -2 };
  assert.equal(traceRadio([west, east], ferry, chart).received, false);
  assert.equal(traceRadio([west, { x: -2, z: 4 }, east], ferry, chart).received, true);
});

test('the same working radios lose and regain contact as the cargo vessel crosses the channel', () => {
  const chart = crossings[1];
  const from = { x: 9, z: 3 };
  const to = { x: 19, z: 3 };
  const passing = { x: 13.5, z: 3, radius: 1.6, height: 2.1 };
  assert.equal(radioPath(from, to, chart, passing), false);
  assert.equal(radioPath(from, to, chart, { ...passing, z: -4 }), true);
});

test('a horn beyond earshot cannot bring the night deckhand to the wheelhouse', () => {
  const watch = new Watch(2);
  watch.start();
  watch.horn();
  assert.equal(watch.crewReady, false);
});

test('the watch attributes a cargo obstruction only when removing the vessel would restore delivery', () => {
  const watch = new Watch(1);
  watch.start();
  watch.buoys = [{x: -15, z: 6}, {x: -5, z: 10}, {x: 5, z: 11}];
  watch.elapsed = 6;
  watch.step(0.01, {x: 0, z: 0});
  assert.equal(watch.trafficObstructedAt, null);
  watch.buoys.push({x: 16, z: 5});
  watch.step(0.01, {x: 0, z: 0});
  assert.equal(watch.receivedAt, null);
  assert.equal(watch.trafficObstructedAt, watch.elapsed);
  const firstBlock = watch.trafficObstructedAt;
  watch.elapsed = 30;
  watch.step(0.01, {x: 0, z: 0});
  assert.equal(watch.receivedAt, watch.elapsed);
  assert.equal(watch.trafficObstructedAt, firstBlock);
});

test('calling the night crew first preserves the actual order of the horn and later delivery', () => {
  const watch = new Watch(2);
  watch.start();
  watch.boat = {...watch.ferry};
  watch.horn();
  watch.step(0.1, {x: 0, z: 0});
  assert.equal(watch.calledAt, 0);
  assert.equal(watch.receivedAt, null);
  assert.equal(watch.mode, 'playing');
  watch.buoys = [{x: -13, z: 5}, {x: -3, z: 8}, {x: 7, z: 12}, {x: 17, z: 12}];
  watch.step(0.1, {x: 0, z: 0});
  assert.equal(watch.receivedAt, watch.elapsed);
  assert.ok(watch.calledAt < watch.receivedAt);
});
