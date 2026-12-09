import type { SavedProgress } from './storage';
import type { ThemeId } from './types';

const UID_PATTERN = /^[a-zA-Z0-9_-]{1,128}$/;
const DAY_KEY_PATTERN = /^(\d{4}-\d{2}-\d{2})?$/;
const VALID_THEMES: ReadonlySet<ThemeId> = new Set(['animals', 'minions', 'capybara']);

export interface CloudProgressPayload {
  uid: string;
  bestScore: number;
  highestLevel: number;
  levelStars: Record<string, number>;
  coins: number;
  claimedChests: number;
  hintsLeft: number;
  shufflesLeft: number;
  freezesLeft: number;
  totalMatches: number;
  dailyStreak: number;
  lastPlayedDay: string;
  lastDailyClaimDay: string;
  theme: ThemeId;
  muted: boolean;
  sfxVolume: number;
  hapticsEnabled: boolean;
}

export function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  const n = typeof value === 'number' && Number.isFinite(value) ? Math.floor(value) : fallback;
  return Math.min(max, Math.max(min, n));
}

export function sanitizeDayKey(value: unknown): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.slice(0, 10);
  return DAY_KEY_PATTERN.test(trimmed) ? trimmed : '';
}

export function sanitizeTheme(value: unknown): ThemeId {
  return typeof value === 'string' && VALID_THEMES.has(value as ThemeId)
    ? (value as ThemeId)
    : 'animals';
}

export function sanitizeStarsMap(raw: unknown): Record<string, number> {
  const clean: Record<string, number> = {};
  if (!raw || typeof raw !== 'object') return clean;
  let count = 0;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (count >= 100) break;
    const lvl = Number(k);
    const stars = Number(v);
    if (
      Number.isInteger(lvl) &&
      lvl >= 1 &&
      lvl <= 100 &&
      Number.isInteger(stars) &&
      stars >= 1 &&
      stars <= 3
    ) {
      clean[String(lvl)] = stars;
      count++;
    }
  }
  return clean;
}

/**
 * Pure defensive payload sanitizer enforcing every schema constraint from firebase-blueprint.json.
 */
export function sanitizeProgressForCloud(
  uid: string,
  progress: SavedProgress
): CloudProgressPayload {
  if (!UID_PATTERN.test(uid)) {
    throw new Error('Neplatné ID uživatele.');
  }
  return {
    uid,
    bestScore: clampInt(progress.bestScore, 0, 100000000, 0),
    highestLevel: clampInt(progress.highestLevel, 1, 100, 1),
    levelStars: sanitizeStarsMap(progress.levelStars),
    coins: clampInt(progress.coins, 0, 10000000, 0),
    claimedChests: clampInt(progress.claimedChests, 0, 1000, 0),
    hintsLeft: clampInt(progress.hintsLeft, 0, 99, 5),
    shufflesLeft: clampInt(progress.shufflesLeft, 0, 99, 3),
    freezesLeft: clampInt(progress.freezesLeft, 0, 99, 3),
    totalMatches: clampInt(progress.totalMatches, 0, 10000000, 0),
    dailyStreak: clampInt(progress.dailyStreak, 1, 10000, 1),
    lastPlayedDay: sanitizeDayKey(progress.lastPlayedDay),
    lastDailyClaimDay: sanitizeDayKey(progress.lastDailyClaimDay),
    theme: sanitizeTheme(progress.theme),
    muted: Boolean(progress.muted),
    sfxVolume:
      typeof progress.sfxVolume === 'number' && Number.isFinite(progress.sfxVolume)
        ? Math.min(1, Math.max(0, Number(progress.sfxVolume.toFixed(2))))
        : 0.85,
    hapticsEnabled: Boolean(progress.hapticsEnabled),
  };
}

/**
 * Deterministically merges local device progress and cloud progress so signing in
 * preserves the player's highest achievements without ever wiping local progress.
 */
export function mergeProgress(local: SavedProgress, remote: SavedProgress): SavedProgress {
  const mergedStars: Record<number, number> = { ...local.levelStars };
  for (const [k, v] of Object.entries(remote.levelStars)) {
    const lvl = Number(k);
    if (Number.isInteger(lvl) && lvl >= 1 && lvl <= 100) {
      mergedStars[lvl] = Math.max(mergedStars[lvl] ?? 0, clampInt(v, 1, 3, 1));
    }
  }

  const pickLatestDay = (a: string | null, b: string | null): string | null => {
    if (!a) return b;
    if (!b) return a;
    return a >= b ? a : b;
  };

  const remoteIsNewer = remote.savedAt > local.savedAt;

  return {
    bestScore: Math.max(local.bestScore, remote.bestScore),
    highestLevel: Math.max(local.highestLevel, remote.highestLevel),
    levelStars: mergedStars,
    coins: Math.max(local.coins, remote.coins),
    claimedChests: Math.max(local.claimedChests, remote.claimedChests),
    hintsLeft: Math.min(99, Math.max(local.hintsLeft, remote.hintsLeft)),
    shufflesLeft: Math.min(99, Math.max(local.shufflesLeft, remote.shufflesLeft)),
    freezesLeft: Math.min(99, Math.max(local.freezesLeft, remote.freezesLeft)),
    totalMatches: Math.max(local.totalMatches, remote.totalMatches),
    dailyStreak: Math.max(local.dailyStreak, remote.dailyStreak),
    lastPlayedDay: pickLatestDay(local.lastPlayedDay, remote.lastPlayedDay),
    lastDailyClaimDay: pickLatestDay(local.lastDailyClaimDay, remote.lastDailyClaimDay),
    theme: remoteIsNewer ? remote.theme : local.theme,
    muted: remoteIsNewer ? remote.muted : local.muted,
    sfxVolume: remoteIsNewer ? remote.sfxVolume : local.sfxVolume,
    hapticsEnabled: remoteIsNewer ? remote.hapticsEnabled : local.hapticsEnabled,
    savedAt: Date.now(),
  };
}
