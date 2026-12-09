import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canClaimDailyReward,
  computeUpdatedStreak,
  decodeLevelStars,
  DEFAULT_PROGRESS,
  encodeLevelStars,
  getDailyRewardForStreak,
  parseCookiePayload,
  serializeCookiePayload,
  type SavedProgress,
} from './storage';

test('levelStars compact encoding round-trips all 100 levels cleanly within cookie size limits', () => {
  const stars: Record<number, number> = {
    1: 3,
    2: 2,
    5: 1,
    42: 3,
    100: 2,
  };
  const encoded = encodeLevelStars(stars);
  assert.equal(encoded.length, 100);
  const decoded = decodeLevelStars(encoded);
  assert.deepEqual(decoded, stars);
});

test('cookie payload serialization preserves full player state including freezes & daily claims (< 512 bytes)', () => {
  const sample: SavedProgress = {
    ...DEFAULT_PROGRESS,
    bestScore: 48250,
    highestLevel: 37,
    levelStars: { 1: 3, 2: 3, 3: 2, 10: 3, 36: 1 },
    coins: 940,
    claimedChests: 4,
    hintsLeft: 9,
    shufflesLeft: 7,
    freezesLeft: 6,
    totalMatches: 412,
    dailyStreak: 6,
    lastPlayedDay: '2026-12-08',
    lastDailyClaimDay: '2026-12-08',
    theme: 'capybara',
    muted: false,
    sfxVolume: 0.72,
    hapticsEnabled: false,
    savedAt: 1796680000000,
  };

  const raw = serializeCookiePayload(sample);
  assert.ok(raw.length < 512, `Cookie payload should stay compact, got ${raw.length} bytes`);

  const restored = parseCookiePayload(raw);
  assert.ok(restored !== null);
  assert.equal(restored!.bestScore, sample.bestScore);
  assert.equal(restored!.highestLevel, sample.highestLevel);
  assert.deepEqual(restored!.levelStars, sample.levelStars);
  assert.equal(restored!.coins, sample.coins);
  assert.equal(restored!.claimedChests, sample.claimedChests);
  assert.equal(restored!.hintsLeft, sample.hintsLeft);
  assert.equal(restored!.shufflesLeft, sample.shufflesLeft);
  assert.equal(restored!.freezesLeft, sample.freezesLeft);
  assert.equal(restored!.totalMatches, sample.totalMatches);
  assert.equal(restored!.dailyStreak, sample.dailyStreak);
  assert.equal(restored!.lastPlayedDay, sample.lastPlayedDay);
  assert.equal(restored!.lastDailyClaimDay, sample.lastDailyClaimDay);
  assert.equal(restored!.theme, sample.theme);
  assert.equal(restored!.sfxVolume, sample.sfxVolume);
  assert.equal(restored!.hapticsEnabled, sample.hapticsEnabled);
});

test('daily streak and escalating 7-day daily rewards calculate accurately', () => {
  assert.deepEqual(computeUpdatedStreak(null, 1, '2026-12-07'), {
    dailyStreak: 1,
    lastPlayedDay: '2026-12-07',
  });
  assert.deepEqual(computeUpdatedStreak('2026-12-07', 4, '2026-12-07'), {
    dailyStreak: 4,
    lastPlayedDay: '2026-12-07',
  });
  assert.deepEqual(computeUpdatedStreak('2026-12-07', 4, '2026-12-08'), {
    dailyStreak: 5,
    lastPlayedDay: '2026-12-08',
  });
  assert.deepEqual(computeUpdatedStreak('2026-12-05', 4, '2026-12-08'), {
    dailyStreak: 1,
    lastPlayedDay: '2026-12-08',
  });

  assert.equal(canClaimDailyReward(null, '2026-12-08'), true);
  assert.equal(canClaimDailyReward('2026-12-07', '2026-12-08'), true);
  assert.equal(canClaimDailyReward('2026-12-08', '2026-12-08'), false);

  const day1 = getDailyRewardForStreak(1);
  const day7 = getDailyRewardForStreak(7);
  const day8 = getDailyRewardForStreak(8);
  assert.equal(day1.day, 1);
  assert.equal(day7.day, 7);
  assert.ok(day7.coins > day1.coins && day7.freezes > day1.freezes);
  assert.equal(day8.day, 1);
});
