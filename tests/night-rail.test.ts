import test from 'node:test';
import assert from 'node:assert/strict';
import { allowed, desk, fresh, project, result, rewind, step, valid } from '../src/night/rail/model.ts';
import type { Order, State } from '../src/night/rail/model.ts';

const relay = { lag: 12, backup: false };
const start: Order[] = ['jun', 'lio', 'launch'];
const dispatch: Order[] = ['loop', 'wait', 'bridge'];
const crew: Order[] = ['twin', 'near'];
const plan: Order[] = [...start, ...dispatch, ...crew];
const win: State = { orders: [...plan, 'hold10', 'run'] };

test('All 24 relay outcomes can get the eight makers home. Times are seconds from 20:00.', () => {
  for (const backup of [true, false]) {
    for (let lag = 1; lag <= 12; lag++) {
      const input = { backup, lag };
      let state = fresh(input);
      for (const command of win.orders) {
        assert.equal(result(state, input), null);
        state = step(state, command);
        assert.ok(valid(state, input));
      }
      const delay = backup ? 0 : Math.max(0, lag - 4);
      const times = [599, 599, 599, 599, 597, 597, 597, 597].map((t) => t + delay);
      assert.deepEqual(result(state, input), { times, departure: 610, bus: true });
    }
  }
});

test('One second can change the result. A longer ferry hold can strand everyone at the bus.', () => {
  const onTime: State = { orders: [...plan, 'run'] };
  assert.equal(result(onTime, { ...relay, lag: 5 })?.times[0], 600);
  assert.equal(result(onTime, { ...relay, lag: 6 }), null);
  const droppedBus: State = { orders: [...plan, 'hold20', 'run'] };
  const manifest = project(desk(droppedBus), relay);
  assert.equal(manifest.aboard, 8);
  assert.equal(manifest.bus, false);
  assert.equal(result(droppedBus, relay), null);
});

test('The single cabin creates a queue. Exchanging platforms changes which exit matters.', () => {
  const single: State = { orders: [...start, ...dispatch, 'near', 'stamp', 'hold10', 'run'] };
  const r = project(desk(single), relay);
  assert.equal(r.groups[3].queue, 24);
  assert.equal(r.aboard, 6);
  assert.equal(result(single, relay), null);
  const swapped: Order[] = ['ira', 'rue', 'launch', ...dispatch, 'twin'];
  const poor: State = { orders: [...swapped, 'near', 'hold10', 'run'] };
  const tight: State = { orders: [...swapped, 'far', 'hold10', 'run'] };
  assert.equal(result(poor, { ...relay, backup: true }), null);
  assert.equal(result(tight, { ...relay, lag: 11 })?.times[7], 610);
  assert.equal(result(tight, relay), null);
});

test('All legal dispatch paths terminate. Both shuttles respect capacity and the raised bridge.', () => {
  let attempts = 0;
  const winners: Order[][] = [];
  function visit(state: State) {
    const d = desk(state);
    if (d.phase === 'pier') {
      attempts++;
      const [a, b] = d.fleet.rides;
      assert.equal(a.count, 12);
      assert.equal(b.count, 4);
      for (const ride of d.fleet.rides) assert.ok(ride.route === 'Loop' || ride.depart >= 6);
      const run = { orders: [...state.orders, ...crew, 'hold10', 'run'] } as State;
      if (result(run, relay)) winners.push(state.orders.slice(3));
      return;
    }
    assert.equal(d.phase, 'quay');
    assert.ok(allowed(d).length > 0);
    for (const command of allowed(d)) visit(step(state, command));
  }
  visit({ orders: start });
  assert.ok(attempts > 5);
  assert.deepEqual(winners, [dispatch]);
});

test('Forged manifests, illegal services, extra staff and out-of-range inputs cannot unlock the finale.', () => {
  const bad: unknown[] = [
    null,
    {},
    { orders: 'launch' },
    { orders: ['jun', 'launch'] },
    { orders: [...start, 'bridge'] },
    { orders: [...start, 'loop', 'loop'] },
    { orders: [...plan, 'far', 'run'] },
    { orders: [...win.orders, 'run'] },
    { orders: win.orders, pass: true },
  ];
  for (const value of bad) {
    assert.equal(valid(value, relay), false);
    assert.equal(result(value as State, relay), null);
  }
  for (const lag of [0, 13, 3.5, NaN]) assert.equal(result(win, { ...relay, lag }), null);
});

test('Repeated staff edits preserve the timetable. Rewind targets preserve upstream choices.', () => {
  let state: State = { orders: plan };
  for (let i = 0; i < 100; i++) state = step(state, 'near');
  state = step(step(state, 'hold10'), 'run');
  assert.deepEqual(desk(state), desk(win));
  assert.deepEqual(result(state, relay), result(win, relay));
  assert.deepEqual(rewind(win, 'quay').orders, start);
  assert.deepEqual(rewind(win, 'pine'), fresh(relay));
  assert.deepEqual(rewind(win, 'pier'), rewind(win, 'undo'));
  assert.equal(result(rewind(state, 'pier'), relay), null);
});
