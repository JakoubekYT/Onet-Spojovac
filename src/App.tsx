import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, signInWithGoogle, signOutGoogle } from './firebase';
import {
  applyGravity,
  applyMatchTimeBonus,
  calculateLevelCoins,
  calculateMatchReward,
  calculateStars,
  COMBO_WINDOW_MS,
  countRemainingTiles,
  findAvailablePair,
  findConnectionPath,
  generateBoard,
  getChestReward,
  getLevelConfig,
  shuffleBoard,
  STARS_PER_CHEST,
  TOTAL_LEVELS,
} from './game/engine';
import {
  deleteCloudProgress,
  loadCloudProgress,
  mergeProgress,
  sanitizeProgressForCloud,
  saveCloudProgress,
} from './game/cloudSync';
import { haptics } from './game/haptics';
import { soundEngine } from './game/sound';
import {
  canClaimDailyReward,
  clearActiveRun,
  clearDeviceProgress,
  DEFAULT_PROGRESS,
  getDailyRewardForStreak,
  getLocalDayKey,
  loadDeviceProgress,
  loadSavedRun,
  saveActiveRun,
  saveDeviceProgress,
  type SavedActiveRun,
  type SavedProgress,
} from './game/storage';
import { THEMES } from './game/themes';
import type {
  ChestReward,
  DailyReward,
  GameStatus,
  Grid,
  Point,
  RunSnapshot,
  ThemeId,
} from './game/types';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { EmojiIcon } from './components/EmojiIcon';
import {
  GameBoard,
  type ActiveConnection,
  type ComboBanner,
  type FloatingScore,
} from './components/GameBoard';
import { GameModals } from './components/GameModals';
import { GravityIcon } from './components/GravityIcon';
import { LevelMapModal } from './components/LevelMapModal';
import type { ParticleCanvasHandle } from './components/ParticleCanvas';
import { OfflineIndicator } from './components/PWAInstallButton';
import { SettingsModal } from './components/SettingsModal';
import { TitleScreen, type AuthUserSummary } from './components/TitleScreen';

const REFILL_COST_COINS = 50;
const FREEZE_DURATION_SEC = 10;

function getComboCallout(comboCount: number): string {
  if (comboCount >= 7) return 'LEGENDA!';
  if (comboCount >= 6) return 'NEUVĚŘITELNÉ!';
  if (comboCount >= 5) return 'MEGA COMBO!';
  if (comboCount >= 4) return 'SUPER!';
  return 'SKVĚLÉ!';
}

function getInitialQueryOptions(): { autostart: boolean; theme?: ThemeId; level?: number } {
  if (typeof window === 'undefined') return { autostart: false };
  const params = new URLSearchParams(window.location.search);
  const autostart = params.get('autostart') === '1';
  const themeParam = params.get('theme');
  const theme: ThemeId | undefined =
    themeParam === 'animals' || themeParam === 'minions' || themeParam === 'capybara'
      ? themeParam
      : undefined;
  const lvlParam = Number(params.get('level'));
  const level =
    Number.isFinite(lvlParam) && lvlParam >= 1 && lvlParam <= TOTAL_LEVELS
      ? Math.floor(lvlParam)
      : undefined;
  return { autostart, theme, level };
}

export default function App() {
  const initialSaved = useRef<SavedProgress>(loadDeviceProgress()).current;
  const queryOpts = useRef(getInitialQueryOptions()).current;

  const [theme, setTheme] = useState<ThemeId>(queryOpts.theme ?? initialSaved.theme);
  const [muted, setMuted] = useState<boolean>(initialSaved.muted);
  const [sfxVolume, setSfxVolume] = useState<number>(initialSaved.sfxVolume);
  const [hapticsEnabled, setHapticsEnabled] = useState<boolean>(initialSaved.hapticsEnabled);
  const [bestScore, setBestScore] = useState<number>(initialSaved.bestScore);
  const [highestLevel, setHighestLevel] = useState<number>(initialSaved.highestLevel);
  const [levelStars, setLevelStars] = useState<Record<number, number>>(initialSaved.levelStars);
  const [coins, setCoins] = useState<number>(initialSaved.coins);
  const [claimedChests, setClaimedChests] = useState<number>(initialSaved.claimedChests);
  const [hintsLeft, setHintsLeft] = useState<number>(initialSaved.hintsLeft);
  const [shufflesLeft, setShufflesLeft] = useState<number>(initialSaved.shufflesLeft);
  const [freezesLeft, setFreezesLeft] = useState<number>(initialSaved.freezesLeft);
  const [totalMatches, setTotalMatches] = useState<number>(initialSaved.totalMatches);
  const [dailyStreak, setDailyStreak] = useState<number>(initialSaved.dailyStreak);
  const [lastPlayedDay, setLastPlayedDay] = useState<string | null>(initialSaved.lastPlayedDay);
  const [lastDailyClaimDay, setLastDailyClaimDay] = useState<string | null>(
    initialSaved.lastDailyClaimDay
  );
  const [savedRun, setSavedRun] = useState<SavedActiveRun | null>(() => loadSavedRun());

  const [status, setStatus] = useState<GameStatus>('title');
  const [level, setLevel] = useState<number>(queryOpts.level ?? initialSaved.highestLevel);
  const [score, setScore] = useState<number>(0);
  const [combo, setCombo] = useState<number>(0);
  const [grid, setGrid] = useState<Grid>(() => generateBoard(getLevelConfig(1)));

  const [selected, setSelected] = useState<Point | null>(null);
  const [hintPair, setHintPair] = useState<[Point, Point] | null>(null);
  const [errorPair, setErrorPair] = useState<[Point, Point] | null>(null);
  const [connection, setConnection] = useState<ActiveConnection | null>(null);
  const [floatingScores, setFloatingScores] = useState<FloatingScore[]>([]);
  const [comboBanner, setComboBanner] = useState<ComboBanner | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [timeBonusFlash, setTimeBonusFlash] = useState<boolean>(false);
  const [freezeSecondsLeft, setFreezeSecondsLeft] = useState<number>(0);
  const [shakeKey, setShakeKey] = useState<number>(0);
  const [dealKey, setDealKey] = useState<number>(0);
  const [themeSheetOpen, setThemeSheetOpen] = useState<boolean>(false);
  const [levelMapOpen, setLevelMapOpen] = useState<boolean>(false);
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [chestRewardPopup, setChestRewardPopup] = useState<ChestReward | null>(null);
  const [dailyRewardPopup, setDailyRewardPopup] = useState<DailyReward | null>(null);
  const [snapshot, setSnapshot] = useState<RunSnapshot | null>(null);

  // Firebase Auth + Cloud Progress Sync state
  const [authUser, setAuthUser] = useState<AuthUserSummary | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [authLoading, setAuthLoading] = useState<boolean>(false);
  const [cloudSyncing, setCloudSyncing] = useState<boolean>(false);
  const cloudDocExistsRef = useRef<boolean>(false);
  const cloudHydratedUidRef = useRef<string | null>(null);
  const lastCloudSigRef = useRef<string>('');
  const cloudDebounceRef = useRef<number | null>(null);

  const levelConfig = getLevelConfig(level);
  const [displaySeconds, setDisplaySeconds] = useState<number>(levelConfig.timeLimit);
  const [timeDanger, setTimeDanger] = useState<'ok' | 'warn' | 'danger'>('ok');
  const [liveStars, setLiveStars] = useState<number>(3);

  const totalStars = useMemo(
    () => Object.values(levelStars).reduce((sum, s) => sum + s, 0),
    [levelStars]
  );

  const remainingPairs = useMemo(
    () => Math.ceil(countRemainingTiles(grid) / 2),
    [grid]
  );

  const canClaimDaily = canClaimDailyReward(lastDailyClaimDay, getLocalDayKey());

  // Refs for 60 FPS loop and instant interaction safety
  const timeLeftRef = useRef<number>(levelConfig.timeLimit);
  const maxTimeRef = useRef<number>(levelConfig.timeLimit);
  const freezeLeftRef = useRef<number>(0);
  const timeBarRef = useRef<HTMLDivElement | null>(null);
  const particleRef = useRef<ParticleCanvasHandle | null>(null);
  const boardSurfaceRef = useRef<HTMLDivElement | null>(null);

  const gridRef = useRef<Grid>(grid);
  gridRef.current = grid;
  const levelRef = useRef<number>(level);
  levelRef.current = level;
  const scoreRef = useRef<number>(score);
  scoreRef.current = score;
  const bestScoreRef = useRef<number>(bestScore);
  bestScoreRef.current = bestScore;
  const comboRef = useRef<number>(combo);
  comboRef.current = combo;
  const statusRef = useRef<GameStatus>(status);
  statusRef.current = status;
  const levelStarsRef = useRef<Record<number, number>>(levelStars);
  levelStarsRef.current = levelStars;
  const claimedChestsRef = useRef<number>(claimedChests);
  claimedChestsRef.current = claimedChests;
  const lastMatchAtRef = useRef<number | null>(null);
  const maxComboRunRef = useRef<number>(1);
  const pairsClearedRef = useRef<number>(0);
  const animIdRef = useRef<number>(1);
  const lastUrgentSecRef = useRef<number>(-1);

  const pendingCommitTimerRef = useRef<number | null>(null);
  const pendingCommitFnRef = useRef<(() => void) | null>(null);
  const errorTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const bonusFlashTimerRef = useRef<number | null>(null);
  const comboBannerTimerRef = useRef<number | null>(null);

  // Sync audio & haptics settings
  useEffect(() => {
    soundEngine.setMuted(muted);
  }, [muted]);

  useEffect(() => {
    soundEngine.setVolume(sfxVolume);
  }, [sfxVolume]);

  useEffect(() => {
    haptics.setEnabled(hapticsEnabled);
  }, [hapticsEnabled]);

  const currentProgress = useMemo<SavedProgress>(
    () => ({
      bestScore,
      highestLevel,
      levelStars,
      coins,
      claimedChests,
      hintsLeft,
      shufflesLeft,
      freezesLeft,
      totalMatches,
      dailyStreak,
      lastPlayedDay,
      lastDailyClaimDay,
      theme,
      muted,
      sfxVolume,
      hapticsEnabled,
      savedAt: Date.now(),
    }),
    [
      bestScore,
      highestLevel,
      levelStars,
      coins,
      claimedChests,
      hintsLeft,
      shufflesLeft,
      freezesLeft,
      totalMatches,
      dailyStreak,
      lastPlayedDay,
      lastDailyClaimDay,
      theme,
      muted,
      sfxVolume,
      hapticsEnabled,
    ]
  );

  const latestProgressRef = useRef<SavedProgress>(currentProgress);
  latestProgressRef.current = currentProgress;

  // Persist all progress to BOTH localStorage AND persistent cookies automatically
  useEffect(() => {
    saveDeviceProgress(currentProgress);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', THEMES[theme].themeColor);
    }
  }, [currentProgress, theme]);

  // Listen to Firebase Google Auth state and hydrate/merge cloud progress
  useEffect(() => {
    let cancelled = false;
    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      if (cancelled) return;
      if (!fbUser) {
        setAuthUser(null);
        setAuthReady(true);
        cloudDocExistsRef.current = false;
        cloudHydratedUidRef.current = null;
        lastCloudSigRef.current = '';
        if (cloudDebounceRef.current) {
          window.clearTimeout(cloudDebounceRef.current);
          cloudDebounceRef.current = null;
        }
        return;
      }

      const summary: AuthUserSummary = {
        uid: fbUser.uid,
        displayName: fbUser.displayName,
        email: fbUser.email,
        photoURL: fbUser.photoURL,
      };
      setAuthUser(summary);
      setAuthReady(true);

      // Hydrate & merge cloud progress once per authenticated user session
      setCloudSyncing(true);
      void (async () => {
        try {
          const { exists, progress: remote } = await loadCloudProgress(fbUser.uid);
          if (cancelled) return;
          if (exists && remote) {
            const merged = mergeProgress(latestProgressRef.current, remote);
            setBestScore(merged.bestScore);
            setHighestLevel(merged.highestLevel);
            setLevelStars(merged.levelStars);
            setCoins(merged.coins);
            setClaimedChests(merged.claimedChests);
            setHintsLeft(merged.hintsLeft);
            setShufflesLeft(merged.shufflesLeft);
            setFreezesLeft(merged.freezesLeft);
            setTotalMatches(merged.totalMatches);
            setDailyStreak(merged.dailyStreak);
            setLastPlayedDay(merged.lastPlayedDay);
            setLastDailyClaimDay(merged.lastDailyClaimDay);
            setTheme(merged.theme);
            setMuted(merged.muted);
            setSfxVolume(merged.sfxVolume);
            setHapticsEnabled(merged.hapticsEnabled);

            cloudDocExistsRef.current = true;
            const mergedSig = JSON.stringify(sanitizeProgressForCloud(fbUser.uid, merged));
            const remoteSig = JSON.stringify(sanitizeProgressForCloud(fbUser.uid, remote));
            if (mergedSig !== remoteSig) {
              await saveCloudProgress(fbUser.uid, merged, true);
            }
            lastCloudSigRef.current = mergedSig;
          } else {
            const localNow = latestProgressRef.current;
            await saveCloudProgress(fbUser.uid, localNow, false);
            if (cancelled) return;
            cloudDocExistsRef.current = true;
            lastCloudSigRef.current = JSON.stringify(
              sanitizeProgressForCloud(fbUser.uid, localNow)
            );
          }
          cloudHydratedUidRef.current = fbUser.uid;
        } catch (err) {
          console.error('Cloud progress sync failed:', err);
        } finally {
          if (!cancelled) setCloudSyncing(false);
        }
      })();
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  // Debounced cloud save whenever local progress changes for signed-in Google users
  useEffect(() => {
    if (!authReady || !authUser) return;
    if (cloudHydratedUidRef.current !== authUser.uid) return;

    const uid = authUser.uid;
    const nextSig = JSON.stringify(sanitizeProgressForCloud(uid, currentProgress));
    if (nextSig === lastCloudSigRef.current) return;

    if (cloudDebounceRef.current) {
      window.clearTimeout(cloudDebounceRef.current);
    }

    cloudDebounceRef.current = window.setTimeout(() => {
      cloudDebounceRef.current = null;
      setCloudSyncing(true);
      void (async () => {
        try {
          await saveCloudProgress(uid, currentProgress, cloudDocExistsRef.current);
          cloudDocExistsRef.current = true;
          lastCloudSigRef.current = nextSig;
        } catch (err) {
          console.error('Debounced cloud save failed:', err);
        } finally {
          setCloudSyncing(false);
        }
      })();
    }, 2000);

    return () => {
      if (cloudDebounceRef.current) {
        window.clearTimeout(cloudDebounceRef.current);
        cloudDebounceRef.current = null;
      }
    };
  }, [authReady, authUser, currentProgress]);

  const persistCurrentRun = useCallback(() => {
    if (statusRef.current !== 'playing' && statusRef.current !== 'paused') return;
    const rem = countRemainingTiles(gridRef.current);
    if (rem <= 0 || timeLeftRef.current <= 1.5) return;
    const run: SavedActiveRun = {
      level: levelRef.current,
      score: scoreRef.current,
      timeRemaining: timeLeftRef.current,
      maxTime: maxTimeRef.current,
      maxCombo: maxComboRunRef.current,
      pairsCleared: pairsClearedRef.current,
      grid: gridRef.current,
      savedAt: Date.now(),
    };
    saveActiveRun(run);
    setSavedRun(run);
  }, []);

  // Auto-save mid-game run when switching tabs or leaving the PWA
  useEffect(() => {
    const handleBeforeUnload = () => persistCurrentRun();
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        persistCurrentRun();
      }
    };
    window.addEventListener('pagehide', handleBeforeUnload);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('pagehide', handleBeforeUnload);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [persistCurrentRun]);

  useEffect(() => {
    const mapped =
      status === 'level_clear' || status === 'game_over' ? 'gameover' : status;
    document.body.dataset.state = mapped;
  }, [status]);

  // Unlock iOS Safari AudioContext on first user gesture
  useEffect(() => {
    const handleUnlock = () => {
      soundEngine.unlock();
    };
    window.addEventListener('pointerdown', handleUnlock, { passive: true });
    window.addEventListener('touchstart', handleUnlock, { passive: true });
    window.addEventListener('keydown', handleUnlock, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', handleUnlock);
      window.removeEventListener('touchstart', handleUnlock);
      window.removeEventListener('keydown', handleUnlock);
    };
  }, []);

  const showToast = useCallback((message: string, durationMs = 2000) => {
    setToastMessage(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, durationMs);
  }, []);

  const clearPendingTimers = useCallback(() => {
    if (pendingCommitTimerRef.current) {
      window.clearTimeout(pendingCommitTimerRef.current);
      pendingCommitTimerRef.current = null;
    }
    pendingCommitFnRef.current = null;
    if (errorTimerRef.current) {
      window.clearTimeout(errorTimerRef.current);
      errorTimerRef.current = null;
    }
  }, []);

  const syncTimeBarVisual = useCallback((remaining: number, maxTime: number) => {
    const ratio = Math.max(0, Math.min(1, remaining / Math.max(1, maxTime)));
    if (timeBarRef.current) {
      timeBarRef.current.style.transform = `scaleX(${ratio})`;
    }
    const ceilSec = Math.max(0, Math.ceil(remaining));
    setDisplaySeconds((prev) => (prev !== ceilSec ? ceilSec : prev));
    const dangerState: 'ok' | 'warn' | 'danger' =
      ratio > 0.5 ? 'ok' : ratio > 0.2 ? 'warn' : 'danger';
    setTimeDanger((prev) => (prev !== dangerState ? dangerState : prev));
    const starsNow = calculateStars(remaining, maxTime);
    setLiveStars((prev) => (prev !== starsNow ? starsNow : prev));
  }, []);

  const startLevel = useCallback(
    (targetLevel: number, carryScore: number) => {
      clearPendingTimers();
      clearActiveRun();
      setSavedRun(null);

      const clampedLvl = Math.max(1, Math.min(TOTAL_LEVELS, targetLevel));
      const cfg = getLevelConfig(clampedLvl);
      const freshGrid = generateBoard(cfg);

      gridRef.current = freshGrid;
      levelRef.current = clampedLvl;
      scoreRef.current = carryScore;
      comboRef.current = 0;
      lastMatchAtRef.current = null;
      maxComboRunRef.current = 1;
      pairsClearedRef.current = 0;
      lastUrgentSecRef.current = -1;
      timeLeftRef.current = cfg.timeLimit;
      maxTimeRef.current = cfg.timeLimit;
      freezeLeftRef.current = 0;

      setLevel(clampedLvl);
      setGrid(freshGrid);
      setScore(carryScore);
      setCombo(0);
      setFreezeSecondsLeft(0);
      setSelected(null);
      setHintPair(null);
      setErrorPair(null);
      setConnection(null);
      setFloatingScores([]);
      setComboBanner(null);
      setSnapshot(null);
      setThemeSheetOpen(false);
      setLevelMapOpen(false);
      setSettingsOpen(false);
      setToastMessage(null);
      setDealKey((k) => k + 1);

      syncTimeBarVisual(cfg.timeLimit, cfg.timeLimit);
      setStatus('playing');
      soundEngine.playBoardDeal();

      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
    },
    [clearPendingTimers, syncTimeBarVisual]
  );

  const resumeSavedRun = useCallback(() => {
    if (!savedRun) {
      startLevel(highestLevel, 0);
      return;
    }
    clearPendingTimers();
    gridRef.current = savedRun.grid;
    levelRef.current = savedRun.level;
    scoreRef.current = savedRun.score;
    comboRef.current = 0;
    lastMatchAtRef.current = null;
    maxComboRunRef.current = savedRun.maxCombo;
    pairsClearedRef.current = savedRun.pairsCleared;
    lastUrgentSecRef.current = -1;
    timeLeftRef.current = savedRun.timeRemaining;
    maxTimeRef.current = savedRun.maxTime;
    freezeLeftRef.current = 0;

    setLevel(savedRun.level);
    setGrid(savedRun.grid);
    setScore(savedRun.score);
    setCombo(0);
    setFreezeSecondsLeft(0);
    setSelected(null);
    setHintPair(null);
    setErrorPair(null);
    setConnection(null);
    setFloatingScores([]);
    setComboBanner(null);
    setSnapshot(null);
    setThemeSheetOpen(false);
    setLevelMapOpen(false);
    setSettingsOpen(false);
    setToastMessage(null);
    setDealKey((k) => k + 1);

    syncTimeBarVisual(savedRun.timeRemaining, savedRun.maxTime);
    setStatus('playing');
    soundEngine.playBoardDeal();
  }, [savedRun, highestLevel, clearPendingTimers, startLevel, syncTimeBarVisual]);

  // Support ?autostart=1 to boot directly into gameplay
  useEffect(() => {
    if (queryOpts.autostart) {
      startLevel(queryOpts.level ?? 1, 0);
    }
  }, [queryOpts.autostart, queryOpts.level, startLevel]);

  // Countdown loop paused cleanly whenever modal/sheet/map/settings/daily popup is open
  useEffect(() => {
    if (
      status !== 'playing' ||
      themeSheetOpen ||
      levelMapOpen ||
      settingsOpen ||
      chestRewardPopup ||
      dailyRewardPopup
    ) {
      return;
    }

    let rafId = 0;
    let lastTs = performance.now();
    let lastBarSync = 0;

    const loop = (now: number) => {
      const rawDt = (now - lastTs) / 1000;
      const dt = Math.min(rawDt, 0.05);
      lastTs = now;

      if (
        comboRef.current > 0 &&
        lastMatchAtRef.current !== null &&
        now - lastMatchAtRef.current > COMBO_WINDOW_MS
      ) {
        comboRef.current = 0;
        setCombo(0);
      }

      // Time Freeze pauses main timer cleanly while ticking down the ice aura
      if (freezeLeftRef.current > 0) {
        const nextFreeze = Math.max(0, freezeLeftRef.current - dt);
        freezeLeftRef.current = nextFreeze;
        const ceilFreeze = Math.ceil(nextFreeze);
        setFreezeSecondsLeft((prev) => (prev !== ceilFreeze ? ceilFreeze : prev));
        rafId = requestAnimationFrame(loop);
        return;
      }

      const nextTime = Math.max(0, timeLeftRef.current - dt);
      timeLeftRef.current = nextTime;

      // Subtle urgent heartbeat tick once per second when 1..10s remain
      const ceilSec = Math.ceil(nextTime);
      if (ceilSec >= 1 && ceilSec <= 10 && ceilSec !== lastUrgentSecRef.current) {
        lastUrgentSecRef.current = ceilSec;
        soundEngine.playUrgentTick();
      }

      if (now - lastBarSync >= 40 || nextTime <= 0) {
        lastBarSync = now;
        syncTimeBarVisual(nextTime, maxTimeRef.current);
      }

      if (nextTime <= 0) {
        clearPendingTimers();
        clearActiveRun();
        setSavedRun(null);
        soundEngine.playGameOver();
        haptics.error();
        const finalScore = scoreRef.current;
        const nextBest = Math.max(bestScoreRef.current, finalScore);
        if (nextBest > bestScoreRef.current) {
          bestScoreRef.current = nextBest;
          setBestScore(nextBest);
        }
        setSnapshot({
          level: levelRef.current,
          score: finalScore,
          bestScore: nextBest,
          maxCombo: maxComboRunRef.current,
          pairsCleared: pairsClearedRef.current,
          timeRemaining: 0,
          timeBonus: 0,
          starsEarned: 0,
          coinsEarned: 0,
          chestUnlocked: false,
          outcome: 'game_over',
        });
        setStatus('game_over');
        return;
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [
    status,
    themeSheetOpen,
    levelMapOpen,
    settingsOpen,
    chestRewardPopup,
    dailyRewardPopup,
    syncTimeBarVisual,
    clearPendingTimers,
  ]);

  const flushPendingCommit = useCallback(() => {
    if (pendingCommitTimerRef.current) {
      window.clearTimeout(pendingCommitTimerRef.current);
      pendingCommitTimerRef.current = null;
    }
    if (pendingCommitFnRef.current) {
      const fn = pendingCommitFnRef.current;
      pendingCommitFnRef.current = null;
      fn();
    }
  }, []);

  const triggerParticlesAtTile = useCallback(
    (pt: Point, accentColor: string, currentCombo: number) => {
      const surface = boardSurfaceRef.current;
      const particles = particleRef.current;
      if (!surface || !particles) return;
      const tileEl = surface.querySelector<HTMLElement>(`[data-tile="${pt.r}-${pt.c}"]`);
      if (!tileEl) return;
      const sRect = surface.getBoundingClientRect();
      const tRect = tileEl.getBoundingClientRect();
      const cx = tRect.left - sRect.left + tRect.width / 2;
      const cy = tRect.top - sRect.top + tRect.height / 2;
      particles.burst(cx, cy, accentColor, currentCombo);
    },
    []
  );

  const handleClaimChest = useCallback(() => {
    const nextTarget = (claimedChestsRef.current + 1) * STARS_PER_CHEST;
    const currentTotal = Object.values(levelStarsRef.current).reduce((sum, s) => sum + s, 0);
    if (currentTotal < nextTarget) return;

    const reward = getChestReward(claimedChestsRef.current + 1);
    setClaimedChests((c) => c + 1);
    setCoins((c) => c + reward.coins);
    setHintsLeft((h) => Math.min(99, h + reward.hints));
    setShufflesLeft((s) => Math.min(99, s + reward.shuffles));
    setFreezesLeft((f) => Math.min(99, f + reward.freezes));
    setChestRewardPopup(reward);
    soundEngine.unlock();
    soundEngine.playChestReward();
    haptics.win();
    particleRef.current?.celebrate();
  }, []);

  const handleClaimDailyReward = useCallback(() => {
    const todayKey = getLocalDayKey();
    if (!canClaimDailyReward(lastDailyClaimDay, todayKey)) return;

    const reward = getDailyRewardForStreak(dailyStreak);
    setCoins((c) => c + reward.coins);
    setHintsLeft((h) => Math.min(99, h + reward.hints));
    setShufflesLeft((s) => Math.min(99, s + reward.shuffles));
    setFreezesLeft((f) => Math.min(99, f + reward.freezes));
    setLastDailyClaimDay(todayKey);
    setDailyRewardPopup(reward);
    soundEngine.unlock();
    soundEngine.playDailyReward();
    haptics.win();
    particleRef.current?.celebrate();
  }, [lastDailyClaimDay, dailyStreak]);

  const handleGoogleSignIn = useCallback(async () => {
    soundEngine.unlock();
    soundEngine.playUiClick();
    haptics.tap();
    setAuthLoading(true);
    try {
      await signInWithGoogle();
      soundEngine.playCoin();
      showToast('Přihlášeno přes Google! Postup se ukládá do cloudu.', 2600);
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code)
          : '';
      if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
        console.error('Google Sign-In failed:', error);
        showToast('Přihlášení přes Google se nezdařilo.', 2600);
      }
    } finally {
      setAuthLoading(false);
    }
  }, [showToast]);

  const handleGoogleSignOut = useCallback(async () => {
    soundEngine.unlock();
    soundEngine.playUiClick();
    haptics.tap();
    if (cloudDebounceRef.current) {
      window.clearTimeout(cloudDebounceRef.current);
      cloudDebounceRef.current = null;
    }
    setAuthLoading(true);
    try {
      await signOutGoogle();
      showToast('Odhlášeno z Google účtu.', 2200);
    } catch (error) {
      console.error('Google Sign-Out failed:', error);
      showToast('Odhlášení se nezdařilo.', 2200);
    } finally {
      setAuthLoading(false);
    }
  }, [showToast]);

  const handleResetProgress = useCallback(() => {
    if (cloudDebounceRef.current) {
      window.clearTimeout(cloudDebounceRef.current);
      cloudDebounceRef.current = null;
    }
    if (authUser) {
      cloudDocExistsRef.current = false;
      lastCloudSigRef.current = '';
      void deleteCloudProgress(authUser.uid).catch((err) =>
        console.error('Cloud progress reset failed:', err)
      );
    }
    clearDeviceProgress();
    setBestScore(DEFAULT_PROGRESS.bestScore);
    setHighestLevel(DEFAULT_PROGRESS.highestLevel);
    setLevelStars({});
    setCoins(DEFAULT_PROGRESS.coins);
    setClaimedChests(0);
    setHintsLeft(DEFAULT_PROGRESS.hintsLeft);
    setShufflesLeft(DEFAULT_PROGRESS.shufflesLeft);
    setFreezesLeft(DEFAULT_PROGRESS.freezesLeft);
    setTotalMatches(0);
    setDailyStreak(1);
    setLastPlayedDay(getLocalDayKey());
    setLastDailyClaimDay(null);
    freezeLeftRef.current = 0;
    setFreezeSecondsLeft(0);
    setSavedRun(null);
    setLevel(1);
    setSettingsOpen(false);
    setStatus('title');
    soundEngine.playUiClick();
    showToast(
      authUser
        ? 'Postup na zařízení i v cloudu byl vymazán'
        : 'Postup na tomto zařízení byl vymazán',
      2200
    );
  }, [authUser, showToast]);

  const handleTileTap = useCallback(
    (point: Point) => {
      soundEngine.unlock();
      if (status !== 'playing' || themeSheetOpen || levelMapOpen || settingsOpen) return;

      if (pendingCommitFnRef.current) {
        flushPendingCommit();
      }

      const currentGrid = gridRef.current;
      const tappedCell = currentGrid[point.r]?.[point.c];
      if (!tappedCell) return;

      if (errorPair) {
        setErrorPair(null);
      }

      if (!selected) {
        soundEngine.playTap();
        haptics.tap();
        setSelected(point);
        return;
      }

      if (selected.r === point.r && selected.c === point.c) {
        soundEngine.playDeselect();
        haptics.tap();
        setSelected(null);
        return;
      }

      const firstPoint = selected;
      const path = findConnectionPath(currentGrid, firstPoint, point);

      if (!path) {
        soundEngine.playError();
        haptics.error();
        setErrorPair([firstPoint, point]);
        setSelected(null);
        if (errorTimerRef.current) window.clearTimeout(errorTimerRef.current);
        errorTimerRef.current = window.setTimeout(() => {
          setErrorPair(null);
        }, 300);
        return;
      }

      // Valid match!
      const now = performance.now();
      const { nextCombo, points } = calculateMatchReward(
        now,
        lastMatchAtRef.current,
        comboRef.current
      );
      lastMatchAtRef.current = now;
      comboRef.current = nextCombo;
      maxComboRunRef.current = Math.max(maxComboRunRef.current, nextCombo);
      pairsClearedRef.current += 1;

      const nextScore = scoreRef.current + points;
      scoreRef.current = nextScore;
      setScore(nextScore);
      setCombo(nextCombo);
      setTotalMatches((m) => m + 1);
      setSelected(null);
      setHintPair(null);

      // +2s Time Bonus
      const nextTime = applyMatchTimeBonus(timeLeftRef.current, maxTimeRef.current);
      timeLeftRef.current = nextTime;
      syncTimeBarVisual(nextTime, maxTimeRef.current);
      setTimeBonusFlash(true);
      if (bonusFlashTimerRef.current) window.clearTimeout(bonusFlashTimerRef.current);
      bonusFlashTimerRef.current = window.setTimeout(() => setTimeBonusFlash(false), 550);

      // Layered Audio + Milestone Fanfare + Haptics + Multi-FX Particle Bursts
      soundEngine.playMatch(nextCombo);
      if (nextCombo === 3 || nextCombo === 5 || nextCombo === 8) {
        soundEngine.playComboMilestone();
      }
      haptics.match();

      const cfg = getLevelConfig(levelRef.current);
      const spec = THEMES[theme].tiles[tappedCell.type % THEMES[theme].tiles.length];
      triggerParticlesAtTile(firstPoint, spec.accent, nextCombo);
      triggerParticlesAtTile(point, spec.accent, nextCombo);

      const effectId = animIdRef.current++;
      setConnection({
        id: effectId,
        path,
        a: firstPoint,
        b: point,
        type: tappedCell.type,
      });

      if (nextCombo >= 3) {
        setShakeKey((k) => k + 1);
        setComboBanner({
          id: effectId,
          text: getComboCallout(nextCombo),
          combo: nextCombo,
        });
        if (comboBannerTimerRef.current) window.clearTimeout(comboBannerTimerRef.current);
        comboBannerTimerRef.current = window.setTimeout(() => {
          setComboBanner(null);
        }, 950);
      }

      const midR = (firstPoint.r + point.r) / 2;
      const midC = (firstPoint.c + point.c) / 2;
      const xPercent = Math.min(84, Math.max(16, ((midC - 0.5) / cfg.cols) * 100));
      const yPercent = Math.min(86, Math.max(14, ((midR - 0.5) / cfg.rows) * 100));
      const popupLabel = nextCombo >= 2 ? `+${points} x${nextCombo}!` : `+${points}`;

      setFloatingScores((prev) => [
        ...prev.slice(-4),
        { id: effectId, xPercent, yPercent, label: popupLabel, combo: nextCombo },
      ]);
      window.setTimeout(() => {
        setFloatingScores((prev) => prev.filter((item) => item.id !== effectId));
      }, 800);

      const commitRemoval = () => {
        const g = gridRef.current.map((row) => [...row]);
        g[firstPoint.r][firstPoint.c] = null;
        g[point.r][point.c] = null;

        const afterGravity = applyGravity(g, cfg.gravity);
        if (cfg.gravity !== 'STATIC') {
          soundEngine.playGravityShift();
        }
        setConnection(null);

        const remaining = countRemainingTiles(afterGravity);
        if (remaining === 0) {
          gridRef.current = afterGravity;
          setGrid(afterGravity);
          clearActiveRun();
          setSavedRun(null);

          const remSec = Math.ceil(timeLeftRef.current);
          const timeBonus = remSec * 10;
          const totalScore = scoreRef.current + timeBonus;
          scoreRef.current = totalScore;
          setScore(totalScore);

          const starsEarned = calculateStars(timeLeftRef.current, maxTimeRef.current);
          const coinsEarned = calculateLevelCoins(
            levelRef.current,
            starsEarned,
            maxComboRunRef.current
          );

          const updatedStars = {
            ...levelStarsRef.current,
            [levelRef.current]: Math.max(levelStarsRef.current[levelRef.current] ?? 0, starsEarned),
          };
          levelStarsRef.current = updatedStars;
          setLevelStars(updatedStars);

          const newTotalStars = Object.values(updatedStars).reduce((sum, s) => sum + s, 0);
          const chestUnlocked = newTotalStars >= (claimedChestsRef.current + 1) * STARS_PER_CHEST;

          setCoins((c) => c + coinsEarned);
          if (levelRef.current % 5 === 0) {
            setHintsLeft((h) => Math.min(99, h + 1));
            setShufflesLeft((s) => Math.min(99, s + 1));
            setFreezesLeft((f) => Math.min(99, f + 1));
          }

          const nextBest = Math.max(bestScoreRef.current, totalScore);
          if (nextBest > bestScoreRef.current) {
            bestScoreRef.current = nextBest;
            setBestScore(nextBest);
          }
          setHighestLevel((hl) => Math.min(TOTAL_LEVELS, Math.max(hl, levelRef.current + 1)));

          soundEngine.playWin(starsEarned);
          haptics.win();
          particleRef.current?.celebrate();

          setSnapshot({
            level: levelRef.current,
            score: totalScore,
            bestScore: nextBest,
            maxCombo: maxComboRunRef.current,
            pairsCleared: pairsClearedRef.current,
            timeRemaining: remSec,
            timeBonus,
            starsEarned,
            coinsEarned,
            chestUnlocked,
            outcome: 'level_clear',
          });
          setStatus('level_clear');
          return;
        }

        if (findAvailablePair(afterGravity) === null) {
          const rescued = shuffleBoard(afterGravity);
          gridRef.current = rescued;
          setGrid(rescued);
          soundEngine.playShuffle();
          haptics.shuffle();
          showToast('Žádné tahy – míchám!', 2200);
        } else {
          gridRef.current = afterGravity;
          setGrid(afterGravity);
        }

        // Persist updated board after every cleared pair so progress survives reloads!
        persistCurrentRun();
      };

      pendingCommitFnRef.current = commitRemoval;
      pendingCommitTimerRef.current = window.setTimeout(() => {
        pendingCommitTimerRef.current = null;
        if (pendingCommitFnRef.current === commitRemoval) {
          pendingCommitFnRef.current = null;
          commitRemoval();
        }
      }, 235);
    },
    [
      status,
      themeSheetOpen,
      levelMapOpen,
      settingsOpen,
      selected,
      errorPair,
      theme,
      flushPendingCommit,
      syncTimeBarVisual,
      triggerParticlesAtTile,
      showToast,
      persistCurrentRun,
    ]
  );

  const handleHint = useCallback(() => {
    soundEngine.unlock();
    if (status !== 'playing' || themeSheetOpen || levelMapOpen || settingsOpen) return;
    if (pendingCommitFnRef.current) flushPendingCommit();

    if (hintsLeft <= 0) {
      if (coins >= REFILL_COST_COINS) {
        setCoins((c) => c - REFILL_COST_COINS);
        setHintsLeft(2);
        soundEngine.playCoin();
        showToast(`Dokoupeny +2 nápovědy (-${REFILL_COST_COINS} mincí)`, 1800);
      } else {
        soundEngine.playError();
        haptics.error();
        showToast('Došly nápovědy!', 1400);
      }
      return;
    }

    const pair = findAvailablePair(gridRef.current);
    if (!pair) {
      const rescued = shuffleBoard(gridRef.current);
      gridRef.current = rescued;
      setGrid(rescued);
      soundEngine.playShuffle();
      showToast('Žádné tahy – míchám!', 2000);
      return;
    }

    soundEngine.playHint();
    haptics.tap();
    setHintsLeft((h) => Math.max(0, h - 1));
    setSelected(null);
    setHintPair([pair.a, pair.b]);
  }, [status, themeSheetOpen, levelMapOpen, settingsOpen, hintsLeft, coins, flushPendingCommit, showToast]);

  const handleManualShuffle = useCallback(() => {
    soundEngine.unlock();
    if (status !== 'playing' || themeSheetOpen || levelMapOpen || settingsOpen) return;
    if (pendingCommitFnRef.current) flushPendingCommit();

    if (shufflesLeft <= 0) {
      if (coins >= REFILL_COST_COINS) {
        setCoins((c) => c - REFILL_COST_COINS);
        setShufflesLeft(2);
        soundEngine.playCoin();
        showToast(`Dokoupeno +2 míchání (-${REFILL_COST_COINS} mincí)`, 1800);
      } else {
        soundEngine.playError();
        haptics.error();
        showToast('Došlo míchání!', 1400);
      }
      return;
    }

    const shuffled = shuffleBoard(gridRef.current);
    gridRef.current = shuffled;
    setGrid(shuffled);
    setSelected(null);
    setHintPair(null);
    setShufflesLeft((s) => Math.max(0, s - 1));
    setDealKey((k) => k + 1);
    soundEngine.playShuffle();
    haptics.shuffle();
    persistCurrentRun();
    showToast('Dlaždice zamíchány!', 1400);
  }, [
    status,
    themeSheetOpen,
    levelMapOpen,
    settingsOpen,
    shufflesLeft,
    coins,
    flushPendingCommit,
    persistCurrentRun,
    showToast,
  ]);

  const handleFreezeTime = useCallback(() => {
    soundEngine.unlock();
    if (status !== 'playing' || themeSheetOpen || levelMapOpen || settingsOpen) return;

    if (freezeLeftRef.current > 0) {
      showToast('Čas už je zmrazený!', 1400);
      return;
    }

    if (freezesLeft <= 0) {
      if (coins >= REFILL_COST_COINS) {
        setCoins((c) => c - REFILL_COST_COINS);
        setFreezesLeft(2);
        soundEngine.playCoin();
        showToast(`Dokoupeno +2 zmrazení (-${REFILL_COST_COINS} mincí)`, 1800);
      } else {
        soundEngine.playError();
        haptics.error();
        showToast('Došlo zmrazení času!', 1400);
      }
      return;
    }

    setFreezesLeft((f) => Math.max(0, f - 1));
    freezeLeftRef.current = FREEZE_DURATION_SEC;
    setFreezeSecondsLeft(FREEZE_DURATION_SEC);
    soundEngine.playFreeze();
    haptics.match();
    showToast('Čas zmrazen na 10 sekund!', 1800);
  }, [
    status,
    themeSheetOpen,
    levelMapOpen,
    settingsOpen,
    freezesLeft,
    coins,
    showToast,
  ]);

  const handleTogglePause = useCallback(() => {
    soundEngine.unlock();
    soundEngine.playUiClick();
    haptics.tap();
    if (status === 'playing') {
      persistCurrentRun();
      setThemeSheetOpen(false);
      setStatus('paused');
    } else if (status === 'paused') {
      setStatus('playing');
    }
  }, [status, persistCurrentRun]);

  const handleToggleMute = useCallback(() => {
    soundEngine.unlock();
    setMuted((m) => !m);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (
        status === 'title' &&
        !levelMapOpen &&
        !settingsOpen &&
        !chestRewardPopup &&
        !dailyRewardPopup &&
        (e.key === 'Enter' || e.key === ' ')
      ) {
        e.preventDefault();
        soundEngine.unlock();
        if (savedRun) {
          resumeSavedRun();
        } else {
          startLevel(highestLevel, 0);
        }
        return;
      }
      if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
        if (dailyRewardPopup) {
          setDailyRewardPopup(null);
          return;
        }
        if (chestRewardPopup) {
          setChestRewardPopup(null);
          return;
        }
        if (settingsOpen) {
          setSettingsOpen(false);
          return;
        }
        if (levelMapOpen) {
          setLevelMapOpen(false);
          return;
        }
        if (themeSheetOpen) {
          setThemeSheetOpen(false);
          return;
        }
        if (status === 'playing' || status === 'paused') {
          e.preventDefault();
          handleTogglePause();
        }
        return;
      }
      if (status === 'playing' && !themeSheetOpen && !levelMapOpen && !settingsOpen) {
        if (e.key === 'h' || e.key === 'H') {
          e.preventDefault();
          handleHint();
        } else if (e.key === 's' || e.key === 'S') {
          e.preventDefault();
          handleManualShuffle();
        } else if (e.key === 'f' || e.key === 'F') {
          e.preventDefault();
          handleFreezeTime();
        } else if (e.key === 'm' || e.key === 'M') {
          e.preventDefault();
          handleToggleMute();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    status,
    highestLevel,
    savedRun,
    themeSheetOpen,
    levelMapOpen,
    settingsOpen,
    chestRewardPopup,
    dailyRewardPopup,
    startLevel,
    resumeSavedRun,
    handleTogglePause,
    handleHint,
    handleManualShuffle,
    handleFreezeTime,
    handleToggleMute,
  ]);

  const activeTheme = THEMES[theme];
  const isFrozen = status === 'playing' && freezeSecondsLeft > 0;
  const timeBarGradient = isFrozen
    ? 'linear-gradient(90deg, #0284C7 0%, #38BDF8 50%, #BAE6FD 100%)'
    : timeDanger === 'ok'
      ? 'linear-gradient(90deg, #16C749 0%, #3CF06A 100%)'
      : timeDanger === 'warn'
        ? 'linear-gradient(90deg, #F59E0B 0%, #FFE01B 100%)'
        : 'linear-gradient(90deg, #E11D48 0%, #FF4D6D 100%)';

  return (
    <div
      className="flex h-[100dvh] w-full items-center justify-center overflow-hidden transition-colors duration-300"
      style={{ background: activeTheme.desktopBackdrop }}
    >
      <OfflineIndicator />

      {/* Mobile Full-Viewport / Desktop 9:16 Portrait Cabinet Container */}
      <main
        className="relative flex h-[100dvh] w-full flex-col overflow-hidden md:h-[min(94dvh,860px)] md:w-auto md:max-w-[480px] md:aspect-[9/16] md:rounded-[32px] md:border md:border-white/20 md:shadow-[0_24px_80px_rgba(0,0,0,0.72)]"
        style={{ background: activeTheme.shellBg }}
      >
        <AmbientBackdrop
          theme={theme}
          feverActive={status === 'playing' && combo >= 3}
          frozen={isFrozen}
        />

        {status === 'title' ? (
          <TitleScreen
            selectedTheme={theme}
            highestLevel={highestLevel}
            totalStars={totalStars}
            coins={coins}
            claimedChests={claimedChests}
            dailyStreak={dailyStreak}
            canClaimDaily={canClaimDaily}
            savedRun={savedRun}
            muted={muted}
            onSelectTheme={(t) => {
              soundEngine.unlock();
              soundEngine.playTap();
              haptics.tap();
              setTheme(t);
            }}
            onStart={() => {
              soundEngine.unlock();
              soundEngine.playUiClick();
              haptics.tap();
              startLevel(highestLevel, 0);
            }}
            onResumeSavedRun={() => {
              soundEngine.unlock();
              soundEngine.playUiClick();
              haptics.tap();
              resumeSavedRun();
            }}
            onOpenMap={() => {
              soundEngine.unlock();
              soundEngine.playUiClick();
              haptics.tap();
              setLevelMapOpen(true);
            }}
            onOpenSettings={() => {
              soundEngine.unlock();
              soundEngine.playUiClick();
              haptics.tap();
              setSettingsOpen(true);
            }}
            onClaimChest={handleClaimChest}
            onClaimDaily={handleClaimDailyReward}
            onToggleMute={handleToggleMute}
            user={authUser}
            authLoading={authLoading}
            cloudSyncing={cloudSyncing}
            onGoogleSignIn={() => {
              void handleGoogleSignIn();
            }}
          />
        ) : (
          <div className="relative z-10 flex h-full w-full flex-col overflow-hidden text-white">
            {/* 1. COMPACT GLOSSY TOP HUD */}
            <header
              className="shrink-0 safe-top px-3 pb-2 border-b shadow-[0_6px_18px_rgba(0,0,0,0.28)]"
              style={{
                backgroundColor: activeTheme.hudBg,
                borderColor: activeTheme.hudBorder,
              }}
            >
              <div className="flex items-center justify-between gap-2">
                {/* Level + Gravity Indicator */}
                <div className="flex items-center gap-2 min-w-0">
                  <div className="flex flex-col leading-none">
                    <span className="text-[10px] font-bold tracking-wider text-white/55">LVL</span>
                    <span
                      data-testid="hud-level"
                      className="font-display text-xl font-bold tabular-nums text-white"
                    >
                      {level}
                    </span>
                  </div>

                  <div
                    title={`${levelConfig.gravityLabel} · ${levelConfig.shapeLabel}`}
                    aria-label={`Gravitace: ${levelConfig.gravityLabel}, rozložení: ${levelConfig.shapeLabel}`}
                    className="flex flex-col leading-tight rounded-xl border border-white/15 bg-white/12 px-2 py-1 shadow-inner"
                  >
                    <div className="flex items-center gap-1 text-[11px] font-bold text-white">
                      <GravityIcon
                        mode={levelConfig.gravity}
                        className="text-xs shrink-0"
                      />
                      <span className="truncate max-w-[74px]">{levelConfig.gravityShort}</span>
                    </div>
                    <span className="truncate max-w-[88px] text-[9.5px] font-semibold text-amber-200/90">
                      {levelConfig.shapeLabel}
                    </span>
                  </div>
                </div>

                {/* Score + Coins + Live Combo Flame */}
                <div className="flex flex-col items-center leading-none">
                  <div className="flex items-center gap-1.5">
                    <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-yellow-200 tabular-nums">
                      <EmojiIcon symbol="🪙" size="text-xs" />
                      {coins}
                    </span>
                    {combo >= 2 && (
                      <span
                        data-testid="hud-combo"
                        className="font-display inline-flex items-center gap-0.5 rounded-lg bg-gradient-to-r from-amber-400 to-yellow-300 px-1.5 py-0.5 text-[11px] font-bold text-slate-950 leading-none shadow-sm"
                      >
                        <EmojiIcon symbol="🔥" size="text-[11px]" />
                        x{combo}!
                      </span>
                    )}
                  </div>
                  <span
                    data-testid="hud-score"
                    className="font-display text-2xl font-bold tabular-nums text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]"
                  >
                    {score.toLocaleString('cs-CZ')}
                  </span>
                </div>

                {/* Sound + Pause Utility Controls */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-label={muted ? 'Zapnout zvuk' : 'Vypnout zvuk'}
                    onPointerDown={(e) => {
                      if (e.button !== 0 && e.pointerType === 'mouse') return;
                      e.currentTarget.blur();
                      handleToggleMute();
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleToggleMute();
                      }
                    }}
                    className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/18 bg-white/12 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_2px_0_rgba(0,0,0,0.28)] transition hover:bg-white/22 active:translate-y-0.5 active:scale-95"
                  >
                    <EmojiIcon symbol={muted ? '🔇' : '🔊'} size="text-xl" />
                  </button>

                  <button
                    type="button"
                    tabIndex={-1}
                    aria-label="Pauza"
                    onPointerDown={(e) => {
                      if (e.button !== 0 && e.pointerType === 'mouse') return;
                      e.currentTarget.blur();
                      handleTogglePause();
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleTogglePause();
                      }
                    }}
                    className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/18 bg-white/12 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_2px_0_rgba(0,0,0,0.28)] transition hover:bg-white/22 active:translate-y-0.5 active:scale-95"
                  >
                    <EmojiIcon symbol="⏸️" size="text-xl" />
                  </button>
                </div>
              </div>

              {/* Full-Width Glossy Candy-Striped 3-Star Time Bar */}
              <div className="mt-2 flex items-center gap-2">
                <div className="relative h-4 flex-1 rounded-full border border-white/15 bg-black/55 p-[2px] shadow-inner">
                  <div className="relative h-full w-full overflow-hidden rounded-full">
                    <div
                      ref={timeBarRef}
                      data-testid="time-bar"
                      className={`relative h-full w-full origin-left overflow-hidden rounded-full transition-[transform] duration-100 ease-linear ${
                        timeDanger === 'danger' ? 'animate-time-danger' : ''
                      }`}
                      style={{
                        background: timeBarGradient,
                        transform: 'scaleX(1)',
                        boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.45)',
                      }}
                    >
                      <div className="time-bar-candy absolute inset-0 opacity-75" />
                    </div>
                  </div>
                  {/* 2-star & 3-star milestone markers */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 transition-transform duration-200 ${
                      liveStars >= 2 ? 'scale-105' : 'scale-90'
                    }`}
                    style={{ left: '24%' }}
                  >
                    <EmojiIcon symbol="⭐" size="text-sm" dimmed={liveStars < 2} />
                  </span>
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 transition-transform duration-200 ${
                      liveStars >= 3 ? 'scale-105' : 'scale-90'
                    }`}
                    style={{ left: '52%' }}
                  >
                    <EmojiIcon symbol="⭐" size="text-sm" dimmed={liveStars < 3} />
                  </span>
                </div>
                <div className="flex items-center gap-1 shrink-0 min-w-[52px] justify-end">
                  {isFrozen ? (
                    <span
                      data-testid="hud-freeze"
                      className="font-display inline-flex items-center gap-0.5 text-xs font-bold tabular-nums text-sky-300"
                    >
                      <EmojiIcon symbol="❄️" size="text-xs" />
                      {freezeSecondsLeft}s
                    </span>
                  ) : (
                    <>
                      {timeBonusFlash && (
                        <span className="font-display text-xs font-bold text-emerald-300">
                          +2s
                        </span>
                      )}
                      <span
                        data-testid="hud-time"
                        className={`font-display text-xs font-bold tabular-nums ${
                          timeDanger === 'danger' ? 'text-rose-400' : 'text-white/90'
                        }`}
                      >
                        {displaySeconds}s
                      </span>
                    </>
                  )}
                </div>
              </div>
            </header>

            {/* 2. CENTER: ORIGINAL-STYLE RESPONSIVE PORTRAIT BOARD */}
            <GameBoard
              grid={grid}
              rows={levelConfig.rows}
              cols={levelConfig.cols}
              theme={theme}
              combo={combo}
              frozen={isFrozen}
              shakeKey={shakeKey}
              dealKey={dealKey}
              remainingPairs={remainingPairs}
              selected={selected}
              hintPair={hintPair}
              errorPair={errorPair}
              connection={connection}
              floatingScores={floatingScores}
              comboBanner={comboBanner}
              obscured={status === 'paused'}
              onTileTap={handleTileTap}
              particleRef={particleRef}
              boardSurfaceRef={boardSurfaceRef}
            />

            {/* 3. FIXED BOTTOM THUMB ZONE: 4-Column Tactile 3D Arcade Booster Dock */}
            <footer
              className="shrink-0 safe-bottom border-t px-2.5 pt-2 shadow-[0_-6px_18px_rgba(0,0,0,0.28)]"
              style={{
                backgroundColor: activeTheme.hudBg,
                borderColor: activeTheme.hudBorder,
              }}
            >
              <div className="grid grid-cols-4 gap-2">
                <button
                  type="button"
                  data-dock-btn="hint"
                  aria-label={`Nápověda (${hintsLeft})`}
                  onPointerDown={(e) => {
                    if (e.button !== 0 && e.pointerType === 'mouse') return;
                    handleHint();
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleHint();
                    }
                  }}
                  className={`relative flex min-h-[54px] flex-col items-center justify-center gap-0.5 overflow-hidden rounded-2xl border-2 px-1.5 py-1.5 transition active:translate-y-0.5 active:scale-95 ${
                    hintsLeft > 0
                      ? 'border-amber-300/80 bg-gradient-to-b from-amber-400/28 to-amber-600/20 text-amber-50 hover:brightness-110 shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_3px_0_rgba(180,83,9,0.75)]'
                      : 'border-white/15 bg-white/8 text-white/70'
                  }`}
                >
                  <EmojiIcon symbol="💡" size="text-xl" />
                  <span className="text-[10.5px] font-bold leading-none whitespace-nowrap">
                    Nápověda
                  </span>
                  <span
                    data-testid="hint-count"
                    className={`font-display absolute top-1 right-1 flex h-4 min-w-[18px] items-center justify-center rounded-full px-1 text-[10px] font-bold leading-none tabular-nums shadow-sm ${
                      hintsLeft > 0
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-yellow-400/25 text-yellow-200'
                    }`}
                  >
                    {hintsLeft > 0 ? hintsLeft : `${REFILL_COST_COINS}`}
                  </span>
                </button>

                <button
                  type="button"
                  data-dock-btn="shuffle"
                  aria-label={`Zamíchat (${shufflesLeft})`}
                  onPointerDown={(e) => {
                    if (e.button !== 0 && e.pointerType === 'mouse') return;
                    handleManualShuffle();
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleManualShuffle();
                    }
                  }}
                  className={`relative flex min-h-[54px] flex-col items-center justify-center gap-0.5 overflow-hidden rounded-2xl border-2 px-1.5 py-1.5 transition active:translate-y-0.5 active:scale-95 ${
                    shufflesLeft > 0
                      ? 'border-sky-300/80 bg-gradient-to-b from-sky-400/28 to-sky-600/20 text-sky-50 hover:brightness-110 shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_3px_0_rgba(3,105,161,0.75)]'
                      : 'border-white/15 bg-white/8 text-white/70'
                  }`}
                >
                  <EmojiIcon symbol="🔀" size="text-xl" />
                  <span className="text-[10.5px] font-bold leading-none whitespace-nowrap">
                    Zamíchat
                  </span>
                  <span
                    data-testid="shuffle-count"
                    className={`font-display absolute top-1 right-1 flex h-4 min-w-[18px] items-center justify-center rounded-full px-1 text-[10px] font-bold leading-none tabular-nums shadow-sm ${
                      shufflesLeft > 0
                        ? 'bg-sky-400 text-slate-950'
                        : 'bg-sky-400/25 text-sky-200'
                    }`}
                  >
                    {shufflesLeft > 0 ? shufflesLeft : `${REFILL_COST_COINS}`}
                  </span>
                </button>

                <button
                  type="button"
                  data-dock-btn="freeze"
                  aria-label={`Zmrazit čas (${freezesLeft})`}
                  onPointerDown={(e) => {
                    if (e.button !== 0 && e.pointerType === 'mouse') return;
                    handleFreezeTime();
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleFreezeTime();
                    }
                  }}
                  className={`relative flex min-h-[54px] flex-col items-center justify-center gap-0.5 overflow-hidden rounded-2xl border-2 px-1.5 py-1.5 transition active:translate-y-0.5 active:scale-95 ${
                    isFrozen
                      ? 'border-cyan-200 bg-gradient-to-b from-cyan-400/45 to-sky-500/35 text-white shadow-[0_0_18px_rgba(56,189,248,0.65)]'
                      : freezesLeft > 0
                        ? 'border-cyan-300/80 bg-gradient-to-b from-cyan-400/28 to-teal-600/20 text-cyan-50 hover:brightness-110 shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_3px_0_rgba(14,116,144,0.75)]'
                        : 'border-white/15 bg-white/8 text-white/70'
                  }`}
                >
                  <EmojiIcon symbol="❄️" size="text-xl" />
                  <span className="text-[10.5px] font-bold leading-none whitespace-nowrap">
                    {isFrozen ? `${freezeSecondsLeft}s` : 'Zmrazit'}
                  </span>
                  <span
                    data-testid="freeze-count"
                    className={`font-display absolute top-1 right-1 flex h-4 min-w-[18px] items-center justify-center rounded-full px-1 text-[10px] font-bold leading-none tabular-nums shadow-sm ${
                      freezesLeft > 0
                        ? 'bg-cyan-300 text-slate-950'
                        : 'bg-cyan-400/25 text-cyan-200'
                    }`}
                  >
                    {freezesLeft > 0 ? freezesLeft : `${REFILL_COST_COINS}`}
                  </span>
                </button>

                <button
                  type="button"
                  data-dock-btn="theme"
                  aria-label="Změnit téma"
                  onPointerDown={(e) => {
                    if (e.button !== 0 && e.pointerType === 'mouse') return;
                    soundEngine.unlock();
                    soundEngine.playUiClick();
                    haptics.tap();
                    setThemeSheetOpen(true);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setThemeSheetOpen(true);
                    }
                  }}
                  className="relative flex min-h-[54px] flex-col items-center justify-center gap-0.5 overflow-hidden rounded-2xl border-2 border-fuchsia-300/70 bg-gradient-to-b from-fuchsia-500/28 to-purple-700/22 px-1.5 py-1.5 text-fuchsia-50 shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_3px_0_rgba(134,25,143,0.75)] transition hover:brightness-110 active:translate-y-0.5 active:scale-95"
                >
                  <EmojiIcon symbol="🎨" size="text-xl" />
                  <span className="text-[10.5px] font-bold leading-none whitespace-nowrap">
                    Téma
                  </span>
                </button>
              </div>
            </footer>
          </div>
        )}

        {/* Global Toast Notification (Title + Gameplay) */}
        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="pointer-events-none absolute top-20 left-1/2 z-50 max-w-[92%] -translate-x-1/2 rounded-2xl border border-amber-300/65 bg-[#121a3e]/95 px-4 py-2 text-center text-sm font-bold text-amber-200 shadow-2xl"
          >
            {toastMessage}
          </div>
        )}

        {/* Modals: Daily Streak Gift, Chest Celebration, Theme Switcher, Pause, Victory, Game Over */}
        <GameModals
          status={status}
          theme={theme}
          level={level}
          score={score}
          totalStars={totalStars}
          claimedChests={claimedChests}
          snapshot={snapshot}
          themeSheetOpen={themeSheetOpen}
          chestRewardPopup={chestRewardPopup}
          dailyRewardPopup={dailyRewardPopup}
          onResume={() => {
            soundEngine.unlock();
            soundEngine.playUiClick();
            haptics.tap();
            setStatus('playing');
          }}
          onRestartLevel={() => {
            soundEngine.unlock();
            soundEngine.playUiClick();
            haptics.tap();
            startLevel(level, status === 'game_over' ? 0 : score);
          }}
          onNextLevel={() => {
            soundEngine.unlock();
            soundEngine.playUiClick();
            haptics.tap();
            startLevel(Math.min(TOTAL_LEVELS, level + 1), score);
          }}
          onGoHome={() => {
            clearPendingTimers();
            persistCurrentRun();
            soundEngine.unlock();
            soundEngine.playUiClick();
            haptics.tap();
            setLevelMapOpen(false);
            setStatus('title');
          }}
          onOpenMap={() => {
            soundEngine.unlock();
            soundEngine.playUiClick();
            haptics.tap();
            setLevelMapOpen(true);
          }}
          onOpenSettings={() => {
            soundEngine.unlock();
            soundEngine.playUiClick();
            haptics.tap();
            setSettingsOpen(true);
          }}
          onClaimChest={handleClaimChest}
          onCloseChestPopup={() => setChestRewardPopup(null)}
          onCloseDailyPopup={() => setDailyRewardPopup(null)}
          onSelectTheme={(t) => {
            soundEngine.unlock();
            soundEngine.playTap();
            haptics.tap();
            setTheme(t);
          }}
          onCloseThemeSheet={() => setThemeSheetOpen(false)}
        />

        {/* 100-Level Campaign Map Modal */}
        <LevelMapModal
          open={levelMapOpen}
          theme={theme}
          highestLevel={highestLevel}
          currentLevel={level}
          levelStars={levelStars}
          totalStars={totalStars}
          coins={coins}
          claimedChests={claimedChests}
          onSelectLevel={(lvl) => {
            soundEngine.unlock();
            soundEngine.playUiClick();
            haptics.tap();
            startLevel(lvl, 0);
          }}
          onClaimChest={handleClaimChest}
          onClose={() => setLevelMapOpen(false)}
        />

        {/* Settings & Device Persistence Modal */}
        <SettingsModal
          open={settingsOpen}
          muted={muted}
          sfxVolume={sfxVolume}
          hapticsEnabled={hapticsEnabled}
          highestLevel={highestLevel}
          totalStars={totalStars}
          coins={coins}
          bestScore={bestScore}
          totalMatches={totalMatches}
          dailyStreak={dailyStreak}
          user={authUser}
          authLoading={authLoading}
          cloudSyncing={cloudSyncing}
          onGoogleSignIn={() => {
            void handleGoogleSignIn();
          }}
          onGoogleSignOut={() => {
            void handleGoogleSignOut();
          }}
          onToggleMute={handleToggleMute}
          onChangeVolume={(v) => setSfxVolume(v)}
          onPreviewSound={() => {
            soundEngine.unlock();
            soundEngine.playMatch(3);
          }}
          onToggleHaptics={() => {
            const next = !hapticsEnabled;
            setHapticsEnabled(next);
            if (next) haptics.tap();
          }}
          onResetProgress={handleResetProgress}
          onClose={() => setSettingsOpen(false)}
        />
      </main>
    </div>
  );
}
