import assert from 'node:assert/strict';
import test from 'node:test';
import { installMemoryStorage } from './helpers.ts';
import { GameManager } from '../src/game/GameManager.ts';
import { LevelManager } from '../src/game/LevelManager.ts';
import { METRIC_KEYS } from '../src/game/metricUtils.ts';
import { serve } from '../src/app/serviceTrial.ts';

const storage = installMemoryStorage();
const manager = GameManager.getInstance();
const chapters = LevelManager.getInstance().getChapters();
const savedKey = 'se_learning_quest_campaign_ep2-rail-quest';
const pair = ['program-sponsor', 'independent-safety-assessor'];

function decisions(run: GameManager, index = 0) {
  const chapter = run.getActiveChapter()!;
  for (const decision of chapter.decisions) {
    const before = run.getActiveMission()!.metricsCurrent;
    const after = run.chooseDecisionOption(decision.options[index].id)!;
    const recorded = after.decisions.at(-1)!.metricsApplied;
    for (const key of METRIC_KEYS) {
      assert.equal(after.metricsCurrent[key] - before[key], recorded[key] ?? 0, key);
    }
  }
  assert.ok(run.getActiveMission()?.awaitingSubgame);
}

test('a faster machine can pass the average while people miss their meeting', () => {
  const standard = serve({ people: 6, fast: false, stocked: false });
  assert.deepEqual(standard.cups, [40, 80, 240, 280, 320, 360]);
  assert.equal(standard.mean, 220);
  assert.equal(standard.onTime, 3); // Include the exact four-minute arrival.
  const faster = serve({ people: 6, fast: true, stocked: false });
  assert.deepEqual(faster.cups, [25, 50, 195, 220, 245, 270]);
  assert.equal(faster.mean, 167.5);
  assert.equal(faster.onTime, 4);
  assert.equal(serve({ people: 6, fast: false, stocked: true }).onTime, 6);
  const rush = serve({ people: 8, fast: false, stocked: true });
  assert.equal(rush.mean, 180);
  assert.equal(rush.onTime, 6);
  assert.equal(serve({ people: 8, fast: true, stocked: true }).onTime, 8);
});

test('skipping decisions cannot unlock the next chapter, excess and duplicate votes never win', () => {
  for (const response of [[...pair, 'passenger-advocacy-group', 'station-maintenance-contractor'], [pair[0], pair[0]]]) {
    manager.resetCampaign();
    manager.startChapter('chapter-1');
    assert.equal(manager.completeSubgame(pair), null);
    assert.deepEqual(manager.getState().completedChapterIds, []);
    decisions(manager);
    const result = manager.completeSubgame(response);
    assert.equal(result?.subgameResult?.passed, false);
    assert.equal(result?.subgameResult?.score, 0);
  }
});

test('all seven Harbour Line exercises are solvable from the offered controls', () => {
  manager.resetCampaign();
  for (const chapter of chapters) {
    const game = chapter.subgame;
    assert.ok(manager.startChapter(chapter.id));
    decisions(manager);
    let answer: string[] | Record<string, string>;
    switch (game.type) {
      case 'priority':
        answer = game.options.slice(0, 2).map(option => option.id);
        break;
      case 'sequence':
        assert.deepEqual(game.steps.slice().sort(), game.correctOrder.slice().sort());
        answer = game.steps.slice();
        break;
      case 'match':
        answer = Object.fromEntries(game.leftItems.map((item, i) => [item, game.rightOptions[i]]));
        break;
      case 'triage':
        answer = { r1: 'block-go', r2: 'mitigate-before-launch', r3: 'accept-and-monitor' };
        break;
    }
    const result = manager.completeSubgame(answer);
    assert.equal(result?.subgameResult?.passed, true, chapter.id);
  }
  assert.deepEqual(manager.getState().completedChapterIds, chapters.map(chapter => chapter.id));
});

test('replay uses original chapter inputs and leaves the active campaign and local save untouched', () => {
  manager.resetCampaign();
  const entry = manager.startChapter('chapter-1')!.metricsBefore;
  decisions(manager);
  const original = manager.completeSubgame(pair)!;
  manager.startChapter('chapter-2');
  manager.chooseDecisionOption(chapters[1].decisions[0].options[0].id);
  const snapshot = structuredClone(manager.getState());
  const saved = storage.getItem(savedKey);
  assert.equal(manager.startChapter('chapter-1'), null);
  for (const option of [0, 1]) {
    const run = manager.openChapter('chapter-1')!;
    assert.ok(run.rehearsal);
    assert.deepEqual(run.getActiveMission()!.metricsBefore, entry);
    decisions(run, option);
    const result = run.completeSubgame(pair)!;
    if (option === 0) assert.deepEqual(result.finalMetrics, original.finalMetrics);
    else assert.notDeepEqual(result.finalMetrics, original.finalMetrics);
    assert.deepEqual(manager.getState(), snapshot);
    assert.equal(storage.getItem(savedKey), saved);
  }
});

test('early wins cannot erase a failed launch assessment or an open critical decision', () => {
  manager.resetCampaign();
  for (const chapter of chapters) {
    assert.ok(manager.startChapter(chapter.id));
    decisions(manager);
    const game = chapter.subgame;
    if (game.type === 'triage') {
      const unsafe = manager.completeSubgame({
        r1: 'accept-and-monitor', r2: 'accept-and-monitor', r3: 'accept-and-monitor',
      })!;
      assert.equal(unsafe.subgameResult?.passed, false);
      assert.equal(unsafe.rating, 'Fragile');
      assert.match(unsafe.summary, /rollback rehearsal/);
      const replay = manager.openChapter(chapter.id)!;
      for (const [i, choice] of chapter.decisions.entries()) {
        replay.chooseDecisionOption(choice.options[i === 2 ? 1 : 0].id);
      }
      const concern = replay.completeSubgame(game.correctAssignments)!;
      assert.equal(concern.subgameResult?.passed, true);
      assert.deepEqual(concern.criticalFlags, ['low_bar_go']);
      assert.equal(concern.rating, 'Fragile');
      assert.match(concern.summary, /critical concern/);
    } else {
      manager.completeSubgame(game.type === 'sequence' ? game.steps : game.type === 'priority' ? pair :
        Object.fromEntries(game.correctPairs.map(p => [p.left, p.right])));
    }
  }
});
