import test from 'node:test';
import assert from 'node:assert/strict';
import {
  built,
  contracts,
  design,
  diagnosis,
  lines,
  service,
  simulate,
  spend,
  testPlan,
} from '../src/skyline/network/model.ts';
import type { Plan } from '../src/skyline/network/model.ts';
import { approve, edit, fresh, readBook, valid } from '../src/skyline/network/progress.ts';

const solutions: Plan[] = [
  design('p', 'b'),
  { ...design('p'), b: { express: false, phase: 5 } },
  { ...design('m', 'c'), p: { express: true, phase: 0 }, b: { express: true, phase: 0 } },
  design('p', 'b', 'm', 'f', 'n', 't'),
  { ...design('p', 'm', 'f', 'c'), b: { express: false, phase: 0 }, e: { express: false, phase: 1 } },
  { ...design('p', 'm', 'b', 'f', 'w'), e: { express: false, phase: 4 } },
];
test('Sound Lines accepts six affordable designs and accounts for each booked seat', () => {
  const expectedLast = [[15], [11], [17], [15, 15], [17, 23, 21], [22, 32, 32, 32, 32, 22, 24]];
  contracts.forEach((c, i) => {
    assert.ok(valid(c, c.start));
    assert.ok(
      testPlan(c, c.start).some((r) => !r.passed),
      'The starting plan must have a gap.',
    );
    const p = solutions[i];
    assert.ok(valid(c, p));
    assert.ok(spend(p) <= c.budget);
    const runs = testPlan(c, p);
    assert.deepEqual(
      runs.map((r) => r.last),
      expectedLast[i],
    );
    for (const r of runs) {
      assert.ok(r.passed);
      const used = new Map<string, number>();
      for (const j of r.journeys) {
        let t = j.start.at,
          pos = j.start.from;
        for (const l of j.legs) {
          assert.equal(pos, l.from);
          assert.equal(t, l.ready);
          assert.ok(!r.scenario.blocked.includes(l.key));
          const base = lines[l.key],
            spec = service(l.key, p[l.key]!);
          assert.deepEqual(new Set([l.from, l.to]), new Set([base.a, base.b]));
          assert.ok(l.depart >= t);
          assert.equal((l.depart - spec.phase) % spec.every, 0);
          assert.equal(l.arrive - l.depart, spec.duration);
          const k = l.key + l.from + l.depart;
          const count = 1 + (used.get(k) ?? 0);
          used.set(k, count);
          assert.ok(count <= spec.seats);
          t = l.arrive + 1;
          pos = l.to;
        }
        assert.equal(pos, j.start.to);
        assert.equal(t - 1, j.arrival);
        assert.ok(t - 1 <= j.start.by);
      }
    }
  });
});
test('Both routes fit the first budget. Two minutes at the interface recover contract two', () => {
  const detour = design('p', 'n', 't');
  assert.equal(spend(detour), spend(solutions[0]));
  assert.equal(testPlan(contracts[0], detour)[0].last, 14);
  const baseline = testPlan(contracts[1], contracts[1].start)[0];
  assert.deepEqual(
    baseline.journeys[0].legs.map((l) => [l.ready, l.depart, l.arrive]),
    [
      [0, 0, 4],
      [5, 9, 15],
    ],
  );
  assert.match(diagnosis(baseline), /Wait at Quay · 4 min/);
  assert.deepEqual(
    testPlan(contracts[1], solutions[1])[0].journeys[0].legs.map((l) => [l.ready, l.depart, l.arrive]),
    [
      [0, 0, 4],
      [5, 5, 11],
    ],
  );
});
test('Full vehicles defer bookings and a faster feeder alone does not clear the queue', () => {
  const c = contracts[2],
    r = testPlan(c, c.start)[0];
  assert.deepEqual(
    r.journeys.map((j) => j.arrival),
    [15, 15, 15, 15, 21, 21, 21, 21, 27, 27, 27, 27],
  );
  assert.equal(r.onTime, 4);
  assert.match(diagnosis(r), /seats/);
  assert.equal(testPlan(c, { ...c.start, p: solutions[2].p })[0].passed, false);
  const scenario = {
    name: 'Two-way',
    blocked: [],
    demand: [
      { from: 'pine' as const, to: 'quay' as const, count: 5, at: 0, by: 4 },
      { from: 'quay' as const, to: 'pine' as const, count: 4, at: 0, by: 4 },
    ],
  };
  const two = simulate(design('p'), scenario);
  assert.equal(two.onTime, 8);
  assert.equal(two.journeys[4].arrival, 10);
  assert.equal(two.journeys[4].legs[0].denied, 1);
});
test('A normal pass can hide common failures. Single outages are generated from the actual lines', () => {
  const tide = contracts[4],
    r = testPlan(tide, tide.start);
  assert.deepEqual(
    r.map((s) => s.onTime),
    [8, 0, 8],
  );
  const c = contracts[5],
    p = solutions[5],
    all = testPlan(c, p);
  assert.deepEqual(
    all.slice(1).map((s) => s.scenario.blocked[0]),
    built(p),
  );
  const broken = simulate(p, { ...c.tests[0], blocked: ['p', 'w'] });
  assert.equal(broken.last, null);
  assert.ok(!broken.passed);
  const express = { ...p, e: { express: true, phase: 0 } };
  assert.ok(testPlan(c, express).every((r) => r.passed));
  assert.equal(spend(express), 17);
  const ring = design('p', 'm', 'f', 'w', 'b', 'e');
  assert.equal(testPlan(c, ring)[0].passed, true);
  assert.equal(testPlan(c, ring).filter((r) => !r.passed).length, 4);
});
test('Revisions invalidate trial credit, preserve prior releases, and reject forged release histories', () => {
  const b = fresh(),
    c = contracts[0];
  const draft = edit(b.jobs[0], solutions[0], c);
  assert.equal(approve(draft, c), draft);
  const signed = approve({ ...draft, tested: true }, c);
  assert.deepEqual(signed.signed, solutions[0]);
  const newPlan = edit(signed, design('p'), c);
  assert.ok(!newPlan.tested);
  assert.deepEqual(newPlan.previous, solutions[0]);
  assert.deepEqual(newPlan.signed, solutions[0]);
  b.jobs[0] = newPlan;
  assert.deepEqual(readBook(JSON.stringify(b)).jobs[0].signed, solutions[0]);
  b.jobs[0].signed = design('p');
  assert.throws(() => readBook(JSON.stringify(b)));
  assert.throws(() => readBook('{"v":1,"jobs":[]}'));
  assert.throws(() => readBook('{"v":2}'));
  for (const p of [
    design('p', 'b', 't'),
    design('m'),
    { p: { express: true, phase: 4 } },
    { t: { express: false, phase: -1 } },
    { unknown: { express: false, phase: 0 } } as Plan,
  ]) {
    assert.equal(valid(c, p), false);
    assert.equal(edit(newPlan, p, c), newPlan);
  }
});
