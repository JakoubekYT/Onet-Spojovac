import { TOTAL_LEVELS } from './engine';
import type { Grid, ThemeId } from './types';

export const LOCAL_STORAGE_KEY = 'onet-pary-progress-v3';
export const ACTIVE_RUN_KEY = 'onet-pary-active-run-v1';
export const PROGRESS_COOKIE_NAME = 'onet_pary_save';
export const COOKIE_MAX_AGE_SEC = 60 * 60 * 24 * 365; // 1 year

export interface SavedProgress {
  bestScore: number;
  highestLevel: number;
  levelStars: Record<number, number>;
  coins: number;
  claimedChests: number;
  hintsLeft: number;
  shufflesLeft: number;
  freezesLeft: number;
  totalMatches: number;
  dailyStreak: number;
  lastPlayedDay: string | null;
  lastDailyClaimDay: string | null;
  theme: ThemeId;
  muted: boolean;
  sfxVolume: number;
  hapticsEnabled: boolean;
  savedAt: number;
}

export interface SavedActiveRun {
  level: number;
  score: number;
  timeRemaining: number;
  maxTime: number;
  maxCombo: number;
  pairsCleared: number;
  grid: Grid;
  savedAt: number;
}

export const DEFAULT_PROGRESS: SavedProgress = {
  bestScore: 0,
  highestLevel: 1,
  levelStars: {},
  coins: 100,
  claimedChests: 0,
  hintsLeft: 5,
  shufflesLeft: 5,
  freezesLeft: 3,
  totalMatches: 0,
  dailyStreak: 1,
  lastPlayedDay: null,
  lastDailyClaimDay: null,
  theme: 'animals',
  muted: false,
  sfxVolume: 0.85,
  hapticsEnabled: true,
  savedAt: 0,
};

/** Computes escalating 7-day daily reward bundle based on streak day. */
export function getDailyRewardForStreak(dailyStreak: number): {
  day: number;
  coins: number;
  hints: number;
  shuffles: number;
  freezes: number;
} {
  const day = ((Math.max(1, Math.floor(dailyStreak)) - 1) % 7) + 1;
  const table = [
    { day: 1, coins: 60, hints: 1, shuffles: 1, freezes: 1 },
    { day: 2, coins: 85, hints: 2, shuffles: 1, freezes: 1 },
    { day: 3, coins: 110, hints: 2, shuffles: 2, freezes: 1 },
    { day: 4, coins: 135, hints: 2, shuffles: 2, freezes: 2 },
    { day: 5, coins: 165, hints: 3, shuffles: 2, freezes: 2 },
    { day: 6, coins: 200, hints: 3, shuffles: 3, freezes: 2 },
    { day: 7, coins: 300, hints: 4, shuffles: 4, freezes: 3 },
  ];
  return table[day - 1];
}

export function canClaimDailyReward(lastDailyClaimDay: string | null, todayKey: string): boolean {
  return lastDailyClaimDay !== todayKey;
}

/** Returns local YYYY-MM-DD key for daily streak tracking. */
export function getLocalDayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Calculates updated consecutive-day streak cleanly. */
export function computeUpdatedStreak(
  previousDay: string | null,
  previousStreak: number,
  todayKey: string
): { dailyStreak: number; lastPlayedDay: string } {
  if (!previousDay) {
    return { dailyStreak: Math.max(1, previousStreak), lastPlayedDay: todayKey };
  }
  if (previousDay === todayKey) {
    return { dailyStreak: Math.max(1, previousStreak), lastPlayedDay: todayKey };
  }
  const prevDate = new Date(`${previousDay}T12:00:00Z`);
  const currDate = new Date(`${todayKey}T12:00:00Z`);
  const diffDays = Math.round((currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays === 1) {
    return { dailyStreak: Math.max(1, previousStreak) + 1, lastPlayedDay: todayKey };
  }
  return { dailyStreak: 1, lastPlayedDay: todayKey };
}

/**
 * Compactly encodes levelStars (levels 1..100, values 0..3) into a trimmed string
 * so the entire 100-level campaign easily fits well under browser 4KB cookie limits.
 */
export function encodeLevelStars(levelStars: Record<number, number>): string {
  let maxLvl = 0;
  for (const key of Object.keys(levelStars)) {
    const lvl = Number(key);
    if (lvl >= 1 && lvl <= TOTAL_LEVELS && (levelStars[lvl] ?? 0) > 0) {
      if (lvl > maxLvl) maxLvl = lvl;
    }
  }
  if (maxLvl === 0) return '';
  let out = '';
  for (let l = 1; l <= maxLvl; l++) {
    const s = Math.max(0, Math.min(3, Math.floor(levelStars[l] ?? 0)));
    out += String(s);
  }
  return out;
}

export function decodeLevelStars(encoded: string): Record<number, number> {
  const result: Record<number, number> = {};
  if (!encoded || typeof encoded !== 'string') return result;
  const limit = Math.min(encoded.length, TOTAL_LEVELS);
  for (let i = 0; i < limit; i++) {
    const val = Number(encoded[i]);
    if (val >= 1 && val <= 3) {
      result[i + 1] = val;
    }
  }
  return result;
}

/** Compact JSON payload stored in persistent browser cookies. */
export function serializeCookiePayload(data: SavedProgress): string {
  const compact = {
    v: 3,
    b: data.bestScore,
    h: data.highestLevel,
    s: encodeLevelStars(data.levelStars),
    c: data.coins,
    ch: data.claimedChests,
    hi: data.hintsLeft,
    sh: data.shufflesLeft,
    fr: data.freezesLeft,
    tm: data.totalMatches,
    ds: data.dailyStreak,
    ld: data.lastPlayedDay ?? '',
    dc: data.lastDailyClaimDay ?? '',
    t: data.theme,
    m: data.muted ? 1 : 0,
    vol: Math.round(data.sfxVolume * 100),
    hp: data.hapticsEnabled ? 1 : 0,
    at: data.savedAt,
  };
  return encodeURIComponent(JSON.stringify(compact));
}

export function parseCookiePayload(raw: string): SavedProgress | null {
  try {
    const parsed = JSON.parse(decodeURIComponent(raw)) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return null;
    const themeVal = parsed.t;
    const theme: ThemeId =
      themeVal === 'animals' || themeVal === 'minions' || themeVal === 'capybara'
        ? themeVal
        : 'animals';
    const volNum = typeof parsed.vol === 'number' ? parsed.vol / 100 : 0.85;
    return {
      bestScore: typeof parsed.b === 'number' ? Math.max(0, parsed.b) : 0,
      highestLevel:
        typeof parsed.h === 'number' ? Math.max(1, Math.min(TOTAL_LEVELS, parsed.h)) : 1,
      levelStars: typeof parsed.s === 'string' ? decodeLevelStars(parsed.s) : {},
      coins: typeof parsed.c === 'number' ? Math.max(0, parsed.c) : 100,
      claimedChests: typeof parsed.ch === 'number' ? Math.max(0, parsed.ch) : 0,
      hintsLeft: typeof parsed.hi === 'number' ? Math.max(0, parsed.hi) : 5,
      shufflesLeft: typeof parsed.sh === 'number' ? Math.max(0, parsed.sh) : 5,
      freezesLeft: typeof parsed.fr === 'number' ? Math.max(0, parsed.fr) : 3,
      totalMatches: typeof parsed.tm === 'number' ? Math.max(0, parsed.tm) : 0,
      dailyStreak: typeof parsed.ds === 'number' ? Math.max(1, parsed.ds) : 1,
      lastPlayedDay: typeof parsed.ld === 'string' && parsed.ld.length > 0 ? parsed.ld : null,
      lastDailyClaimDay: typeof parsed.dc === 'string' && parsed.dc.length > 0 ? parsed.dc : null,
      theme,
      muted: parsed.m === 1,
      sfxVolume: Math.max(0, Math.min(1, volNum)),
      hapticsEnabled: parsed.hp !== 0,
      savedAt: typeof parsed.at === 'number' ? parsed.at : 0,
    };
  } catch {
    return null;
  }
}

function readCookie(name: string): string | null {
  if (typeof document === 'undefined' || !document.cookie) return null;
  const pairs = document.cookie.split(';');
  const prefix = `${name}=`;
  for (const part of pairs) {
    const trimmed = part.trim();
    if (trimmed.startsWith(prefix)) {
      return trimmed.slice(prefix.length);
    }
  }
  return null;
}

function writeCookie(name: string, value: string, maxAgeSec: number): void {
  if (typeof document === 'undefined') return;
  try {
    document.cookie = `${name}=${value}; max-age=${maxAgeSec}; path=/; SameSite=Lax`;
  } catch {
    // Ignore cookie errors in restricted contexts
  }
}

function normalizeProgress(raw: Partial<SavedProgress>): SavedProgress {
  const validTheme: ThemeId =
    raw.theme === 'animals' || raw.theme === 'minions' || raw.theme === 'capybara'
      ? raw.theme
      : 'animals';
  return {
    bestScore: typeof raw.bestScore === 'number' ? Math.max(0, raw.bestScore) : 0,
    highestLevel:
      typeof raw.highestLevel === 'number'
        ? Math.max(1, Math.min(TOTAL_LEVELS, raw.highestLevel))
        : 1,
    levelStars: raw.levelStars && typeof raw.levelStars === 'object' ? raw.levelStars : {},
    coins: typeof raw.coins === 'number' ? Math.max(0, raw.coins) : 100,
    claimedChests: typeof raw.claimedChests === 'number' ? Math.max(0, raw.claimedChests) : 0,
    hintsLeft: typeof raw.hintsLeft === 'number' ? Math.max(0, raw.hintsLeft) : 5,
    shufflesLeft: typeof raw.shufflesLeft === 'number' ? Math.max(0, raw.shufflesLeft) : 5,
    freezesLeft: typeof raw.freezesLeft === 'number' ? Math.max(0, raw.freezesLeft) : 3,
    totalMatches: typeof raw.totalMatches === 'number' ? Math.max(0, raw.totalMatches) : 0,
    dailyStreak: typeof raw.dailyStreak === 'number' ? Math.max(1, raw.dailyStreak) : 1,
    lastPlayedDay: typeof raw.lastPlayedDay === 'string' ? raw.lastPlayedDay : null,
    lastDailyClaimDay: typeof raw.lastDailyClaimDay === 'string' ? raw.lastDailyClaimDay : null,
    theme: validTheme,
    muted: Boolean(raw.muted),
    sfxVolume:
      typeof raw.sfxVolume === 'number' ? Math.max(0, Math.min(1, raw.sfxVolume)) : 0.85,
    hapticsEnabled: raw.hapticsEnabled !== false,
    savedAt: typeof raw.savedAt === 'number' ? raw.savedAt : 0,
  };
}

/**
 * Loads device progress from localStorage + cookie mirror (preferring the most recent save,
 * seamlessly migrating legacy v2 localStorage data, and falling back to cookies if localStorage was cleared).
 */
export function loadDeviceProgress(): SavedProgress {
  let localData: SavedProgress | null = null;
  let cookieData: SavedProgress | null = null;

  if (typeof window !== 'undefined') {
    try {
      const rawV3 = window.localStorage.getItem(LOCAL_STORAGE_KEY);
      if (rawV3) {
        localData = normalizeProgress(JSON.parse(rawV3) as Partial<SavedProgress>);
      } else {
        // Migrate legacy v2 key if present
        const rawV2 = window.localStorage.getItem('onet-pary-progress-v2');
        if (rawV2) {
          localData = normalizeProgress(JSON.parse(rawV2) as Partial<SavedProgress>);
        }
      }
    } catch {
      // Ignore storage access failures
    }
  }

  const rawCookie = readCookie(PROGRESS_COOKIE_NAME);
  if (rawCookie) {
    cookieData = parseCookiePayload(rawCookie);
  }

  let chosen: SavedProgress = { ...DEFAULT_PROGRESS };
  if (localData && cookieData) {
    // Pick the fresher save (or higher level progress if timestamps match)
    chosen =
      cookieData.savedAt > localData.savedAt ||
      (cookieData.savedAt === localData.savedAt && cookieData.highestLevel > localData.highestLevel)
        ? cookieData
        : localData;
  } else if (localData) {
    chosen = localData;
  } else if (cookieData) {
    chosen = cookieData;
  }

  // Update daily streak on launch
  const todayKey = getLocalDayKey();
  const streak = computeUpdatedStreak(chosen.lastPlayedDay, chosen.dailyStreak, todayKey);
  return {
    ...chosen,
    dailyStreak: streak.dailyStreak,
    lastPlayedDay: streak.lastPlayedDay,
  };
}

/** Persists progress simultaneously to localStorage AND 1-year browser cookie. */
export function saveDeviceProgress(data: SavedProgress): void {
  const stamped: SavedProgress = { ...data, savedAt: Date.now() };
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(stamped));
    } catch {
      // Ignore quota errors
    }
  }
  writeCookie(PROGRESS_COOKIE_NAME, serializeCookiePayload(stamped), COOKIE_MAX_AGE_SEC);
}

/** Resets all saved device progress & clears active run cookie/localStorage. */
export function clearDeviceProgress(): void {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(LOCAL_STORAGE_KEY);
      window.localStorage.removeItem('onet-pary-progress-v2');
      window.localStorage.removeItem(ACTIVE_RUN_KEY);
    } catch {
      // Ignore
    }
  }
  writeCookie(PROGRESS_COOKIE_NAME, '', 0);
}

/** Saves the live mid-level board state so refreshing or closing the app resumes seamlessly. */
export function saveActiveRun(run: SavedActiveRun): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ACTIVE_RUN_KEY, JSON.stringify(run));
  } catch {
    // Ignore quota errors
  }
}

export function loadSavedRun(): SavedActiveRun | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(ACTIVE_RUN_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedActiveRun>;
    if (
      typeof parsed.level !== 'number' ||
      typeof parsed.timeRemaining !== 'number' ||
      parsed.timeRemaining <= 1 ||
      !Array.isArray(parsed.grid)
    ) {
      return null;
    }
    return {
      level: Math.max(1, Math.min(TOTAL_LEVELS, parsed.level)),
      score: typeof parsed.score === 'number' ? parsed.score : 0,
      timeRemaining: parsed.timeRemaining,
      maxTime: typeof parsed.maxTime === 'number' ? parsed.maxTime : parsed.timeRemaining,
      maxCombo: typeof parsed.maxCombo === 'number' ? parsed.maxCombo : 1,
      pairsCleared: typeof parsed.pairsCleared === 'number' ? parsed.pairsCleared : 0,
      grid: parsed.grid,
      savedAt: typeof parsed.savedAt === 'number' ? parsed.savedAt : Date.now(),
    };
  } catch {
    return null;
  }
}

export function clearActiveRun(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(ACTIVE_RUN_KEY);
  } catch {
    // Ignore
  }
}
