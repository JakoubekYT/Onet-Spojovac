import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_PROGRESS } from './storage';
import { mergeProgress, sanitizeProgressForCloud } from './cloudMerge';

test('sanitizeProgressForCloud clamps bounds and strips invalid stars/dates', () => {
  const payload = sanitizeProgressForCloud('valid_uid-123', {
    ...DEFAULT_PROGRESS,
    highestLevel: 999,
    hintsLeft: -5,
    shufflesLeft: 250,
    freezesLeft: 120,
    sfxVolume: 3.5,
    lastPlayedDay: 'invalid-date-string-too-long',
    lastDailyClaimDay: '2026-12-08',
    levelStars: { 1: 3, 2: 5, 105: 2, 10: 2 },
  });

  assert.equal(payload.uid, 'valid_uid-123');
  assert.equal(payload.highestLevel, 100);
  assert.equal(payload.hintsLeft, 0);
  assert.equal(payload.shufflesLeft, 99);
  assert.equal(payload.freezesLeft, 99);
  assert.equal(payload.sfxVolume, 1);
  assert.equal(payload.lastPlayedDay, '');
  assert.equal(payload.lastDailyClaimDay, '2026-12-08');
  assert.deepEqual(payload.levelStars, { '1': 3, '10': 2 });
});

test('sanitizeProgressForCloud rejects poisoned UIDs', () => {
  assert.throws(() => sanitizeProgressForCloud('bad/uid$hack', DEFAULT_PROGRESS));
  assert.throws(() => sanitizeProgressForCloud('', DEFAULT_PROGRESS));
});

test('mergeProgress keeps highest stars per level and maximum progress across devices', () => {
  const local = {
    ...DEFAULT_PROGRESS,
    bestScore: 4200,
    highestLevel: 8,
    coins: 220,
    levelStars: { 1: 2, 2: 3, 3: 1 },
    freezesLeft: 4,
    lastDailyClaimDay: '2026-12-07',
    savedAt: 1000,
  };
  const remote = {
    ...DEFAULT_PROGRESS,
    bestScore: 3100,
    highestLevel: 12,
    coins: 500,
    levelStars: { 1: 3, 2: 1, 4: 3 },
    freezesLeft: 2,
    lastDailyClaimDay: '2026-12-08',
    theme: 'minions' as const,
    savedAt: 2000,
  };

  const merged = mergeProgress(local, remote);
  assert.equal(merged.bestScore, 4200);
  assert.equal(merged.highestLevel, 12);
  assert.equal(merged.coins, 500);
  assert.equal(merged.freezesLeft, 4);
  assert.deepEqual(merged.levelStars, { 1: 3, 2: 3, 3: 1, 4: 3 });
  assert.equal(merged.lastDailyClaimDay, '2026-12-08');
  assert.equal(merged.theme, 'minions');
});
