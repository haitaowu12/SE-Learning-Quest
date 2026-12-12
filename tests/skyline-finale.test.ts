import test from 'node:test';
import assert from 'node:assert/strict';
import { allowance, covers, lawful, reference, run, stamp } from '../src/skyline/finale/model.ts';
import { fresh, observe, parse, revise, sign } from '../src/skyline/finale/progress.ts';

const winner = { ...reference(), minute: 4, priority: true, divert: true, prepay: true };

test('Through Ticket joins clocks and capacities at the last pair, even when the contracts pass', () => {
  const r = run(reference(), 0);
  assert.deepEqual(r.tests, [true, true, true]);
  assert.equal(r.pier.margin, 3);
  assert.equal(r.check, 8);
  assert.deepEqual([r.aboard, r.margin], [4, -5]);
  assert.equal(stamp(r.last.ready), '08:10:15');
  assert.equal(stamp(r.sailing), '08:10:10');
  assert.equal(r.pass, false);
  const split = run({ ...reference(), express: false }, 0);
  assert.deepEqual(
    split.people.map((p) => p.rail),
    [240, 240, 240, 240, 600, 600, 600, 600],
  );
  assert.deepEqual(split.tests, [true, false, true]);
  const crowd = run(reference(), 1);
  assert.deepEqual([crowd.aboard, crowd.last.depart, crowd.last.pier], [4, 480, 660]);
  const works = run(reference(), 2);
  assert.deepEqual([works.aboard, works.last.depart, works.last.pier], [0, 480, 660]);
  const bus = run({ ...winner, quay: { route: 2, early: 0, hold: 20 }, prepay: false }, 2);
  assert.equal(bus.aboard, 8);
  assert.equal(bus.pass, false);
  assert.equal(bus.pier.bus, false);
  const expensive = run({ ...winner, quay: { route: 2, early: 10, hold: 10 } }, 2);
  assert.equal(expensive.aboard, 8);
  assert.equal(expensive.credits, allowance + 1);
  assert.equal(expensive.pass, false);
});
test('Through Ticket exhausts every legal configuration, checking passenger order, solutions and extension risk', () => {
  let valid = 0;
  const margins: number[] = [];
  const bool = [true, false],
    steps = [0, 10, 20];
  for (const express of bool)
    for (const minute of [4, 5, 6])
      for (const priority of bool)
        for (const divert of bool)
          for (const prepay of bool)
            for (const route of [0, 1, 2])
              for (const early of steps)
                for (const hold of steps) {
                  const p = { express, minute, priority, divert, prepay, quay: { route, early, hold } };
                  if (!lawful(p)) continue;
                  ++valid;
                  const trial = [0, 1, 2, 3].map((i) => run(p, i));
                  for (const r of trial) {
                    assert.equal(r.people.length, 8);
                    assert.equal(Math.max(...r.people.map((x) => x.ready)), r.last.ready);
                    assert.equal(r.people[4].pier, r.people[7].pier);
                    assert.ok(
                      r.people.every(
                        (x) =>
                          x.rail + 60 <= x.depart &&
                          x.depart < x.pier &&
                          x.pier < x.doors &&
                          x.doors < x.ready,
                      ),
                    );
                    assert.equal(r.pass, r.tests.every(Boolean) && r.margin >= 0 && r.credits <= allowance);
                  }
                  if (!trial.slice(0, 3).every((x) => x.pass)) continue;
                  assert.equal(trial[2].last.route, 'Loop');
                  assert.equal(trial[2].credits, allowance);
                  margins.push(trial[2].margin);
                  assert.equal(trial[3].margin, trial[2].margin - 20);
                  assert.equal(trial[3].pass, false);
                }
  assert.equal(valid, 1008);
  assert.deepEqual(margins.sort(), [3, 3, 5, 5]);
});
test('Through Ticket requires fresh evidence and preserves the signed baseline on edits', () => {
  const base = observe(fresh(), 0);
  const revised = revise(base, winner);
  assert.deepEqual(revised.prior, base.draft);
  assert.equal(covers(winner, [0, 1]), false);
  const partial = observe(observe(revised, 0), 1);
  assert.equal(sign(partial).signed, undefined);
  const accepted = sign(observe(partial, 2));
  assert.deepEqual(accepted.signed, winner);
  const stressed = observe(accepted, 3);
  assert.equal(stressed.stress, true);
  const edited = revise(stressed, reference());
  assert.equal(edited.signed, winner);
  assert.deepEqual(edited.draft.tests, []);
  assert.deepEqual(revise(edited, winner).draft.tests, [0, 1, 2]);
  assert.deepEqual(parse(JSON.stringify(edited)), edited);
  for (const bad of [
    { ...base, signed: reference() },
    { ...base, stress: true },
    { ...base, draft: { plan: winner, tests: [2, 2] } },
    { ...base, draft: { plan: { ...winner, minute: '4' }, tests: [0] } },
    { ...base, draft: { plan: { ...winner, quay: { route: 4, early: 0, hold: 0 } }, tests: [0] } },
  ])
    assert.throws(() => parse(JSON.stringify(bad)));
});
