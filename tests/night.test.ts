import assert from 'node:assert/strict';
import test from 'node:test';
import {
  blank,
  decode,
  derive,
  dossier,
  fork,
  load,
  report,
  save,
  swap,
  update,
  validRun,
} from '../src/night/book.ts';
import type { Book, Chapters } from '../src/night/book.ts';
import * as watch from '../src/night/watch/model.ts';
import type { Contact, Inputs, Seal, State } from '../src/night/watch/model.ts';

const quay: Chapters[0] = {
  step: 'post',
  correction: -7,
  at: 610,
  pins: [548, 610, 615],
  wire: 'deck',
  move: 5,
  tested: true,
  witness: 'deck',
};
const haul: Chapters[1] = {
  eye: 2,
  filter: 2,
  receipt: true,
  buffer: true,
  trace: 'DDRRDDLSCRURRDSCULBLLULLUU',
};
const direct: Chapters[1] = {
  eye: 1,
  filter: 1,
  receipt: true,
  buffer: false,
  trace: 'DDRRDRRDSCULBLLULLUU',
};
const twoRoutes: Chapters[2] = {
  lines: [
    ['A', 'B', 'C', 'Drift'],
    ['F', 'J', 'G', 'Drift'],
  ],
  slots: { A: 1, B: 3, C: 1, F: 1, J: 2, G: 3 },
  tested: ['clear', 'squall', 'cut'],
};
const oneRoute: Chapters[2] = {
  lines: [['A', 'B', 'C', 'Drift'], []],
  slots: { A: 1, B: 3, C: 1 },
  tested: ['clear', 'squall'],
};
const rail: Chapters[3] = {
  orders: ['jun', 'lio', 'launch', 'loop', 'wait', 'bridge', 'twin', 'near', 'hold10', 'run'],
};
const play = (b: Book): Book => ({ ...b, now: { ...b.now, playing: true } });
const restore = (b: Book) => decode(JSON.stringify(b));

function finish(b: Book, state: Chapters[number]): Book {
  const next = update(play(b), state, true);
  assert.equal(next.now.act, b.now.act + 1);
  assert.equal(next.now.playing, false);
  assert.ok(validRun(next.now));
  return next;
}

// Derive every handoff from replayable decisions. No synthetic relay or boarding times.
function crossing(witness: 'gate' | 'deck' = 'deck', dive = haul, radio = twoRoutes) {
  let b = finish(blank(), { ...quay, witness });
  for (const state of [dive, radio, rail]) b = finish(b, state);
  const { finding, salvage, relay, service } = derive(b.now);
  assert.ok(finding && salvage && relay && service);
  return { b, input: { finding, salvage, relay, service } };
}

function transmit(input: Inputs, contact: Contact, at: number): State {
  let s = watch.rearrange(watch.fresh(), 'first', 2);
  for (const trial of [0, 1, 2]) s = watch.prove({ ...s, trial }, input);
  assert.ok(watch.cleared(s));
  return { ...s, contact, at, sent: true };
}

test('A successful attempt remains a draft until committed. Only the active chapter can advance.', () => {
  const b = blank();
  assert.equal(update(b, quay, true), b);
  const started = play(b);
  assert.equal(update(started, b.now.states[0]!, true), started);
  assert.equal(update(started, haul, true), started);
  const draft = restore(update(started, quay));
  assert.deepEqual(draft.now.states, [quay]);
  assert.deepEqual(derive(draft.now), {});
  assert.deepEqual(dossier(draft.now), []);
  const next = finish(draft, quay);
  assert.deepEqual(derive(next.now), { finding: { proof: 'deck', late: 5 } });
  assert.equal(next.now.states.length, 2);
  assert.equal(update(next, haul), next);
  assert.deepEqual(b, blank());
});

test('Every ordered selection of three distinct punches must confront old trips, gate scans and echoes', () => {
  const { input } = crossing();
  const seals = Object.keys(watch.seals) as Seal[];
  const winners: string[] = [];
  let tried = 0;
  for (const a of seals)
    for (const b of seals)
      for (const c of seals) {
        const line = [a, b, c];
        if (new Set(line).size < 3) continue;
        tried++;
        let s = { ...watch.fresh(), line };
        for (const trial of [0, 1, 2]) {
          const flow = watch.trial(input, line, trial);
          s = watch.prove({ ...s, trial }, input);
          assert.equal(s.tested.includes(trial), flow.pass);
          if (flow.pass) {
            assert.equal(flow.holes.length, trial === 0 ? 4 : 8);
            assert.equal(flow.holes.length, flow.names.length);
            assert.ok(flow.holes.every((x) => x.voyage && x.deck));
            assert.equal(flow.lit, trial !== 0);
          }
        }
        assert.ok(watch.valid(s, input));
        if (watch.cleared(s)) winners.push(line.join(' '));
      }
  assert.equal(tried, 120);
  assert.deepEqual(winners.sort(), [
    'deck voyage first',
    'deck voyage last',
    'voyage deck first',
    'voyage deck last',
  ]);
});

test('Rearranging punches invalidates the previous evidence and transmission', () => {
  const { input } = crossing();
  const sent = transmit(input, 'sera', 610);
  assert.deepEqual(watch.prove(sent, input), sent);
  assert.equal(watch.rearrange(sent, 'first', 2), sent);
  const moved = watch.rearrange(sent, 'first', 0);
  assert.deepEqual(moved.line, watch.fresh().line);
  assert.deepEqual(moved.tested, []);
  assert.equal(moved.sent, false);
  assert.equal(watch.result(moved, input), null);
  assert.deepEqual(watch.prove(moved, input).tested, []);
  assert.equal(watch.result({ ...sent, sent: false }, input), null);
});

test('Proof must be taken between boarding and cast-off. The lamp waits for the slowest receipt.', () => {
  const { b, input } = crossing();
  assert.deepEqual(input.relay, { backup: true, lag: 8 });
  assert.deepEqual(input.service, {
    times: [599, 599, 599, 599, 597, 597, 597, 597],
    departure: 610,
    bus: true,
  });
  for (const at of [596, 611]) {
    const attempt = transmit(input, 'sera', at);
    assert.equal(watch.result(attempt, input), null);
    assert.equal(watch.rescue(input, attempt).process.names.length, 7);
    const failed = restore(update(play(b), attempt));
    assert.deepEqual(failed.now.states[4], attempt);
    assert.equal(update(failed, attempt, true), failed);
    assert.equal(derive(failed.now).ending, undefined);
  }
  for (const [source, at, litAt] of [
    ['spare', 597, 607], // Lio's proof arrives at 605, before the stair group.
    ['sera', 610, 618],
    ['queue', 609, 620],
    ['queue', 610, 621],
    ['skiff', 597, 629],
  ] as const) {
    const win = restore(finish(b, transmit(input, source, at)));
    assert.deepEqual(derive(win.now).ending, { source, litAt, slack: 620 - litAt, onTime: litAt <= 620 });
    assert.equal(dossier(win.now).length, 5);
    assert.equal(update(win, quay, true), win);
  }
});

test('One radio path, no buffer and a gate witness leave the courier as the only working fallback', () => {
  const { b, input } = crossing('gate', direct, oneRoute);
  assert.deepEqual(input.salvage, { spare: false, buffer: false });
  assert.deepEqual(input.relay, { backup: false, lag: 7 });
  assert.equal(input.service.times[7], 600);
  for (const source of ['spare', 'queue', 'sera'] as const) {
    const attempt = transmit(input, source, 600);
    assert.equal(watch.valid(attempt, input), source === 'sera');
    assert.equal(watch.result(attempt, input), null);
    assert.equal(watch.rescue(input, attempt).pass, false);
  }
  const win = finish(b, transmit(input, 'skiff', 600));
  assert.deepEqual(derive(win.now).ending, { source: 'skiff', litAt: 632, slack: -12, onTime: false });
});

test('Five cells can still earn a second path. Only testing a cut earns that fallback.', () => {
  const alternative: Chapters[2] = {
    lines: [
      ['H', 'I', 'Drift'],
      ['A', 'B', 'C', 'Drift'],
    ],
    slots: { H: 1, I: 3, A: 1, B: 3, C: 1 },
    tested: ['clear', 'squall', 'cut'],
  };
  const { b, input } = crossing('gate', direct, alternative);
  assert.deepEqual(input.relay, { backup: true, lag: 7 });
  assert.equal(watch.contacts(input).queue.enabled, false);
  const win = finish(b, transmit(input, 'spare', 610));
  assert.deepEqual(derive(win.now).ending, { source: 'spare', litAt: 617, slack: 3, onTime: true });
  const untested = crossing('gate', direct, { ...alternative, tested: ['clear', 'squall'] });
  assert.equal(watch.contacts(untested.input).spare.enabled, false);
  assert.equal(watch.result(win.now.states[4]!, untested.input), null);
});

test('A fork keeps exactly the preceding decisions. Both histories survive reload, swapping and export.', () => {
  const { b, input } = crossing();
  const original = finish(b, transmit(input, 'sera', 610));
  assert.equal(swap(original), original);
  for (const bad of [-1, 0.5, 5, 6]) assert.equal(fork(original, bad), original);
  assert.equal(fork(blank(), 1).now.act, 0);
  for (let act = 0; act < 5; act++) {
    const branch = restore(fork(original, act));
    assert.deepEqual(branch.other, original.now);
    assert.equal(branch.now.act, act);
    assert.equal(branch.now.states.length, act + 1);
    assert.deepEqual(branch.now.states.slice(0, act), original.now.states.slice(0, act));
    assert.notDeepEqual(branch.now.states[act], original.now.states[act]);
    assert.equal(dossier(branch.now).length, act);
  }
  const replay = finish(fork(original, 4), transmit(input, 'skiff', 610));
  const restored = restore(swap(replay));
  assert.deepEqual(restored.now, original.now);
  assert.equal(derive(restored.now).ending?.onTime, true);
  assert.equal(derive(restored.other!).ending?.onTime, false);
  assert.deepEqual(swap(restored), replay);
  const records = [...report(restored).matchAll(/\x60{3}json\n([\s\S]*?)\n\x60{3}/g)].map((m) =>
    JSON.parse(m[1]),
  );
  assert.deepEqual(
    records,
    [original.now, replay.now].map((r) => ({ observations: derive(r), decisions: r.states })),
  );
});

test('Replay rejects forged claims, broken handoffs and damaged alternate crossings', () => {
  const { b, input } = crossing();
  const sent = transmit(input, 'sera', 610);
  const win = finish(b, sent);
  for (const patch of [
    { tested: [0, 1, 1] },
    { tested: [0, 1] },
    { trial: 3 },
    { line: watch.fresh().line },
    { line: ['deck', 'deck', 'deck'] },
    { line: ['voyage', 'constructor', 'deck'] },
    { contact: '__proto__' },
    { at: 620.5 },
    { sent: 'yes' },
  ]) {
    const forged = { ...sent, ...patch } as State;
    assert.equal(watch.valid(forged, input), false);
    assert.equal(watch.result(forged, input), null);
    const started = play(b);
    assert.equal(update(started, forged, true), started);
  }
  // Each replacement passes in isolation. In the original chain it breaks the next handoff.
  for (const [index, replacement] of [
    [0, { ...quay, witness: 'gate' }],
    [1, direct],
    [2, { ...twoRoutes, tested: ['clear'] }],
    [3, { orders: rail.orders.slice(0, -1) }],
    [4, { ...sent, at: 596 }],
  ] satisfies [number, Chapters[number]][]) {
    const states = win.now.states.with(index, replacement);
    const damaged = { ...win.now, states };
    assert.throws(() => decode(JSON.stringify({ ...win, now: damaged })));
    assert.throws(() => decode(JSON.stringify({ ...win, other: damaged })));
  }
  for (const patch of [
    { v: 0 },
    { sound: 1 },
    { now: null },
    { now: { ...win.now, playing: true } },
    { other: null },
  ]) {
    assert.throws(() => decode(JSON.stringify({ ...win, ...patch })));
  }
  assert.throws(() => decode('{'));
  assert.throws(() => decode(' '.repeat(100001) + JSON.stringify(win)));
});

test('Saving and reloading a branch preserves progress and never overwrites a newer tab', (t) => {
  const store = new Map<string, string>();
  const browser = {
    location: { pathname: '/quest/night/' },
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
    },
  };
  for (const [name, value] of Object.entries(browser)) {
    const old = Object.getOwnPropertyDescriptor(globalThis, name);
    Object.defineProperty(globalThis, name, { configurable: true, value });
    t.after(() => {
      if (old) Object.defineProperty(globalThis, name, old);
      else Reflect.deleteProperty(globalThis, name);
    });
  }
  const initial = load();
  const { b } = crossing();
  const branch = { ...fork(b, 2), sound: false };
  const current = save(initial, branch);
  assert.equal(current.warning, '');
  browser.location.pathname = '/quest/night';
  assert.deepEqual(load().book, branch);
  const switched = save(current, swap(branch));
  const stale = save(current, play(branch));
  assert.ok(stale.warning);
  assert.deepEqual([...store.values()], [switched.raw]);
  assert.deepEqual(load().book, play(branch));
});

import { boundary, stress } from '../src/night/watch/margin.ts';
test('The optional lift experiment finds the last acceptable delay using all eight receipts', () => {
  const { input } = crossing();
  for (const contact of ['sera', 'queue', 'spare', 'skiff'] as const) {
    const s = transmit(input, contact, 610);
    const before = JSON.stringify({ input, s });
    const margin = boundary(input, s);
    assert.equal(margin, { sera: 13, queue: 12, spare: 13, skiff: -1 }[contact]);
    for (let delay = 0; delay <= 25; delay++) {
      const outcome = stress(input, s, delay);
      assert.equal(outcome.met, delay <= margin);
      assert.equal(outcome.missed, delay <= 13 ? 0 : 4);
    }
    assert.equal(JSON.stringify({ input, s }), before);
  }
});
