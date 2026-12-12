import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chapters, connect, defaults, dive, valid, signature, negotiate } from '../src/mbse/model.ts';
import type { Design } from '../src/mbse/model.ts';
import { amend, certified, end, file, fresh, parseBook, report, testCase } from '../src/mbse/record.ts';

const fixed = connect(defaults(), 'filter', 'helm');
const receipt = connect(fixed, 'claw', 'log');
const sonar = { ...receipt, parts: { ...receipt.parts, eye: 1, filter: 1 } };
const pilot = { ...sonar, loss: 1, parts: { ...sonar.parts, helm: 1, log: 1 } };
const dual = { ...pilot, speed: 0, parts: { ...pilot.parts, eye: 2, filter: 2 } };
const final = { ...dual, speed: 1, blind: 1 };
test('Only a correctly typed port may replace one input. Network identity is independent of draw order.', () => {
  assert.equal(connect(fixed, 'eye', 'log'), fixed);
  assert.equal(connect(fixed, 'filter', 'helm'), fixed);
  assert.equal(receipt.wires.length, 4);
  assert.equal(valid({ ...fixed, wires: fixed.wires.concat(receipt.wires[3]) }), false);
  assert.equal(signature({ ...fixed, wires: fixed.wires.toReversed() }), signature(fixed));
  assert.equal(dive(0, defaults(), 'clear').pass, false);
  assert.equal(dive(0, fixed, 'clear').pass, true);
  const t = dive(1, fixed, 'clear');
  assert.equal(t.collected, true);
  assert.equal(t.stored, false);
  assert.deepEqual(
    t.checks.filter((c) => !c.pass).map((c) => c.id),
    ['R2'],
  );
  assert.equal(dive(1, receipt, 'clear').pass, true);
});
test('Signal overlap, lost contact, local decisions and deferred upload are independent constraints', () => {
  assert.equal(dive(2, receipt, 'murk').fix, false);
  assert.equal(dive(2, { ...receipt, parts: { ...receipt.parts, eye: 2 } }, 'murk').fix, false);
  assert.equal(dive(2, sonar, 'murk').fix, true);
  assert.equal(dive(3, sonar, 'shadow').at, 111);
  assert.equal(dive(3, { ...sonar, loss: 1 }, 'shadow').attempt, false);
  const disconnected = dive(3, { ...pilot, parts: { ...pilot.parts, log: 0 } }, 'shadow');
  assert.equal(disconnected.collected, true);
  assert.equal(disconnected.stored, false);
  assert.equal(dive(3, pilot, 'shadow').pass, true);
});
test('Independent time and energy arithmetic includes both legs, current and no-fix search', () => {
  const flow = dive(4, dual, 'flow');
  assert.equal(flow.wh, 2 * 12 + 12 + 7 + 5 + 8 + 4 + 8);
  assert.equal(flow.at, 2 * 36 + 6 + 8 + 12);
  assert.equal(dive(4, { ...dual, speed: 1 }, 'flow').pass, false);
  assert.equal(dive(5, dual, 'dark').at, 128);
  assert.equal(dive(5, { ...dual, blind: 1 }, 'dark').at, 78);
  const empty = dive(5, final, 'dark');
  assert.deepEqual([empty.at, empty.wh, empty.attempt, empty.pass], [58, 68, false, true]);
  assert.deepEqual(
    empty.checks.map((c) => c.id),
    ['R5', 'R3', 'R4'],
  );
  assert.equal(dive(5, final, 'flow').at, 78);
  assert.equal(dive(5, final, 'flow').wh, 84);
});
test('Exhaustive final hardware and rule combinations with correct cables leave two distinct winning tradeoffs', () => {
  const winners: Design[] = [];
  for (const eye of [0, 1, 2])
    for (const filter of [0, 1, 2])
      for (const helm of [0, 1])
        for (const claw of [0, 1])
          for (const log of [0, 1])
            for (const loss of [0, 1, 2])
              for (const blind of [0, 1])
                for (const speed of [0, 1, 2]) {
                  const d = {
                    parts: { eye, filter, helm, claw, log },
                    loss,
                    blind,
                    speed,
                    wires: receipt.wires,
                  };
                  if (chapters[5].seas.every((sea) => dive(5, d, sea).pass)) winners.push(d);
                }
  assert.deepEqual(winners, [final, { ...final, parts: { ...final.parts, claw: 1 } }]);
});
test('An archived run cannot qualify a changed design. Signed revision results are reconstructed and forged progress rejected.', () => {
  let b = fresh();
  assert.equal(amend(b, final), b);
  for (const [i, model] of [fixed, receipt, sonar, pilot, dual, final].entries()) {
    b = amend(b, model);
    assert.equal(file(b), b);
    for (const c of chapters[i].seas) {
      b = testCase(b, c);
      assert.equal(b.live.tested.length, new Set(b.live.tested).size);
    }
    assert.equal(certified(i, b.live), true);
    const alt = amend(b, { ...b.live.model, wires: b.live.model.wires.slice(1) });
    assert.equal(alt.live.tested.length, 0);
    assert.equal(alt.old, b.live);
    assert.equal(file(alt), alt);
    assert.equal(parseBook(JSON.stringify(alt)).old?.revision, b.live.revision);
    b = parseBook(JSON.stringify(file(b)));
  }
  assert.equal(end(b), true);
  assert.equal(report(b).signed.flatMap((x) => x.verification).length, 14);
  assert.equal(amend(b, defaults()), b);
  const broken = structuredClone(b);
  broken.signed[1].model = fixed;
  assert.throws(() => parseBook(JSON.stringify(broken)));
  b.signed[0].model = { ...fixed, speed: 2 };
  assert.throws(() => parseBook(JSON.stringify(b)));
});
test('The changed brief is infeasible as issued. Only explicit concessions change the answer.', () => {
  const deals: number[][] = [];
  for (const claw of [0, 1])
    for (let b = 81; b <= 85; b++)
      for (let s = 80; s <= 84; s++) {
        const plan = negotiate(final, claw, b, s);
        assert.equal(plan.runs[0].limit, 65);
        if (plan.feasible) deals.push([claw, b, s]);
      }
  assert.deepEqual(deals, [
    [0, 84, 80],
    [0, 84, 81],
    [0, 85, 80],
    [1, 81, 84],
  ]);
  assert.equal(final.parts.claw, 0);
  assert.equal(dive(5, final, 'flow').limit, 102);
});

test('A live receipt survives a failed return. A queued receipt still needs a working path home.', () => {
  const stranded = dive(4, { ...dual, speed: 2 }, 'flow');
  const deferred = dive(4, { ...dual, speed: 2 }, 'shadow');
  for (const run of [stranded, deferred]) {
    assert.equal(run.docked, false);
    assert.equal(run.stored, true);
    assert.equal(run.collected, false);
    assert.equal(run.pass, false);
  }
  assert.equal(stranded.checks.find((c) => c.id === 'R2')?.pass, true);
  assert.equal(deferred.checks.find((c) => c.id === 'R2')?.observed, 'Receipt stranded');
  assert.equal(deferred.received, false);
});
