import assert from 'node:assert';
import { QUESTION_BANK, getStageQuestions, pickQuestion, getStoryQuestion, getFinalPuzzle, getStoryClueCount } from '../src/questions.js';
import {
  CHARACTER_SKINS, ACHIEVEMENTS, createDefaultProfile,
  evaluateAchievements, tryUnlockSkin,
} from '../src/rewards.js';
import { getStageData } from '../src/level.js';
import { createPlayer, stepPlayer, stepPlatforms, surfaceAt } from '../src/physics.js';
import { normalizeLeaderboard, formatCountdown, submitVerifiedScore } from '../src/competition.js';

// 1. Question bank: 20 / 30 / 40 = 90 unique questions, 4 choices, valid correct index
assert.strictEqual(QUESTION_BANK[1].length, 20);
assert.strictEqual(QUESTION_BANK[2].length, 30);
assert.strictEqual(QUESTION_BANK[3].length, 40);
const seen = new Set();
for (const s of [1, 2, 3]) {
  for (const q of getStageQuestions(s)) {
    assert.strictEqual(q.choices.length, 4);
    assert.ok(q.correct >= 0 && q.correct < 4);
    assert.ok(q.explanation.length > 5);
    assert.ok(!seen.has(q.q), `duplicate question: ${q.q}`);
    seen.add(q.q);
  }
}
assert.strictEqual(seen.size, 90);
assert.ok(pickQuestion(2, new Set()).stage === 2);
for (const stage of [1, 2, 3]) {
  assert.strictEqual(getStoryClueCount(stage), 5);
  for (let i = 0; i < 5; i++) { const clue = getStoryQuestion(stage, i); assert.ok(clue.story); assert.strictEqual(clue.choices.length, 4); }
  assert.ok(getFinalPuzzle(stage).storyFinal);
  const stageData = getStageData(stage);
  assert.ok(stageData.platforms.filter(platform => platform.storyStation).length >= 5, `stage ${stage} needs at least five clue islands`);
}

// 2. Rewards: skin unlock & achievements
{
  const prof = createDefaultProfile();
  assert.ok(!tryUnlockSkin(prof, 'cyber_gold')); // needs 50 coins
  prof.coins = 60;
  assert.ok(tryUnlockSkin(prof, 'cyber_gold'));
  assert.strictEqual(prof.coins, 10);
  assert.strictEqual(prof.skinId, 'cyber_gold');

  prof.correctAnswers = 5;
  prof.chestsOpened = 3;
  const res = evaluateAchievements(prof, { completedStage1: true, fastAnswer: true, score: 350, wonGame: true });
  assert.strictEqual(res.achievements.length, ACHIEVEMENTS.length);
  assert.ok(CHARACTER_SKINS.length >= 5);
}

// 3. Locked bridge blocks surfaceAt until unlocked
{
  const st = getStageData(1);
  const bridge = st.platforms.find(p => p.id === 'bridge1');
  assert.ok(bridge.locked);
  assert.strictEqual(surfaceAt(st.platforms, bridge.x, bridge.z), -Infinity);
  bridge.locked = false;
  assert.strictEqual(surfaceAt(st.platforms, bridge.x, bridge.z), bridge.h);
}

// 4. Moving platform carries grounded player
{
  const plats = [{ id: 'm', x: 0, z: 0, baseX: 0, baseZ: 0, dx: 0, dz: 0, w: 3, d: 3, h: 1, move: { axis: 'x', amp: 2, speed: 1 } }];
  const pl = createPlayer({ x: 0, y: 1, z: 0 });
  stepPlayer(pl, {}, plats, 1 / 60);
  assert.ok(pl.grounded);
  stepPlatforms(plats, 0.5);
  const movedX = plats[0].dx;
  assert.ok(Math.abs(movedX) > 0);
  const prevX = pl.x;
  stepPlayer(pl, {}, plats, 1 / 60);
  assert.ok(Math.abs((pl.x - prevX) - movedX) < 1e-6);
}

// 5. Competition leaderboard normalization, deduplication, countdown & duplicate submission guard
{
  const raw = [
    { userId: 'u1', nickname: 'أحمد', score: 120 },
    { userId: 'u1', nickname: 'أحمد', score: 250 },
    { userId: 'u2', nickname: 'سارة', score: 310 },
    { userId: 'u3', nickname: 'خالد', score: 90 },
  ];
  const norm = normalizeLeaderboard(raw);
  assert.strictEqual(norm.length, 3);
  assert.strictEqual(norm[0].nickname, 'سارة');
  assert.strictEqual(norm[0].rank, 1);
  assert.strictEqual(norm[1].score, 250);
  assert.strictEqual(formatCountdown(125), '02:05');

  const dup = await submitVerifiedScore(200, 250);
  assert.strictEqual(dup.submitted, false);
  assert.strictEqual(dup.duplicate, true);
}

console.log('game tests passed');
