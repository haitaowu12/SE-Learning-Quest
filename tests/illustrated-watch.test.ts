import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateTrial } from '../src/adventure/model.ts';
import { nightWatch } from '../src/adventure/night-watch.ts';
import { currentRecord, dispatchVoyage, replayVoyage } from '../src/adventure/voyage/model.ts';
import { atScene, readyScene } from './voyage-helpers.ts';

for (const device of ['beacon', 'messenger'] as const) {
  test(`Night watch challenges the dependency of the ${device} without changing the day rehearsal`, () => {
    const day = Object.freeze(evaluateTrial(device, 'hold'));
    for (const change of ['none', 'move', 'relief'] as const) {
      const night = nightWatch(day, change);
      const works = device === 'beacon' ? change === 'move' : change === 'relief';
      assert.equal(night.noticed, works);
      assert.equal(night.acted, works);
      assert.equal(night.clear, change === 'move');
      assert.equal(night.staffed, change === 'relief');
    }
    assert.equal(day.acted, true);
    assert.throws(() => nightWatch(evaluateTrial(device, 'wait'), 'move'), /rehearse/);
  });
}
test('Receiver exercises do not observe a human. A missed warning in a field exercise is a different result.', () => {
  const receiver = currentRecord(replayVoyage(readyScene(atScene('receiver'))));
  for (const run of receiver.runs) for (const row of run.observations) {
    assert.equal(row.held, null);
    assert.equal(row.perceived, null);
  }
  const day = dispatchVoyage(atScene('warning'), { type: 'choose', socket: 'warning', tile: 'exposed' });
  const trial = dispatchVoyage(dispatchVoyage(day, { type: 'run', caseId: 'day' }), { type: 'run', caseId: 'night' });
  const [bright, dark] = currentRecord(replayVoyage(trial)).runs;
  const lower = dark.observations.find(row => row.site === 'Lower Quay')!;
  assert.equal(bright.observations.find(row => row.site === 'Lower Quay')!.held, true);
  assert.equal(lower.seconds, null);
  assert.deepEqual([lower.received, lower.perceived, lower.held], [true, false, false]);
  assert.ok(dark.observations.filter(row => row.site !== 'Lower Quay').every(row => row.held));
  const revised = dispatchVoyage(trial, { type: 'choose', socket: 'warning', tile: 'beacon' });
  assert.equal(currentRecord(replayVoyage(revised)).runs.length, 0);
});
