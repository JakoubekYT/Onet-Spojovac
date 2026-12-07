import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Coins, Lightbulb, Palette, Pause, Shuffle, Star, Volume2, VolumeX } from 'lucide-react';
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
import { haptics } from './game/haptics';
import { soundEngine } from './game/sound';
import { THEMES } from './game/themes';
import type { ChestReward, GameStatus, Grid, Point, RunSnapshot, ThemeId } from './game/types';
import { GameBoard, type ActiveConnection, type FloatingScore } from './components/GameBoard';
import { GameModals } from './components/GameModals';
import { GravityIcon } from './components/GravityIcon';
import { LevelMapModal } from './components/LevelMapModal';
import type { ParticleCanvasHandle } from './components/ParticleCanvas';
import { OfflineIndicator } from './components/PWAInstallButton';
import { TitleScreen } from './components/TitleScreen';

const STORAGE_KEY = 'onet-pary-progress-v2';
const REFILL_COST_COINS = 50;

interface SavedProgress {
  bestScore: number;
  highestLevel: number;
  levelStars: Record<number, number>;
  coins: number;
  claimedChests: number;
  hintsLeft: number;
  shufflesLeft: number;
  theme: ThemeId;
  muted: boolean;
}

function loadProgress(): SavedProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SavedProgress>;
      const validTheme: ThemeId =
        parsed.theme === 'animals' || parsed.theme === 'minions' || parsed.theme === 'capybara'
          ? parsed.theme
          : 'animals';
      return {
        bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : 0,
        highestLevel:
          typeof parsed.highestLevel === 'number'
            ? Math.max(1, Math.min(TOTAL_LEVELS, parsed.highestLevel))
            : 1,
        levelStars:
          parsed.levelStars && typeof parsed.levelStars === 'object' ? parsed.levelStars : {},
        coins: typeof parsed.coins === 'number' ? Math.max(0, parsed.coins) : 100,
        claimedChests: typeof parsed.claimedChests === 'number' ? Math.max(0, parsed.claimedChests) : 0,
        hintsLeft: typeof parsed.hintsLeft === 'number' ? Math.max(0, parsed.hintsLeft) : 5,
        shufflesLeft: typeof parsed.shufflesLeft === 'number' ? Math.max(0, parsed.shufflesLeft) : 5,
        theme: validTheme,
        muted: Boolean(parsed.muted),
      };
    }
  } catch {
    // Ignore storage access failures in private browsing
  }
  return {
    bestScore: 0,
    highestLevel: 1,
    levelStars: {},
    coins: 100,
    claimedChests: 0,
    hintsLeft: 5,
    shufflesLeft: 5,
    theme: 'animals',
    muted: false,
  };
}

function saveProgress(data: SavedProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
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
  const initialSaved = useRef<SavedProgress>(loadProgress()).current;
  const queryOpts = useRef(getInitialQueryOptions()).current;

  const [theme, setTheme] = useState<ThemeId>(queryOpts.theme ?? initialSaved.theme);
  const [muted, setMuted] = useState<boolean>(initialSaved.muted);
  const [bestScore, setBestScore] = useState<number>(initialSaved.bestScore);
  const [highestLevel, setHighestLevel] = useState<number>(initialSaved.highestLevel);
  const [levelStars, setLevelStars] = useState<Record<number, number>>(initialSaved.levelStars);
  const [coins, setCoins] = useState<number>(initialSaved.coins);
  const [claimedChests, setClaimedChests] = useState<number>(initialSaved.claimedChests);
  const [hintsLeft, setHintsLeft] = useState<number>(initialSaved.hintsLeft);
  const [shufflesLeft, setShufflesLeft] = useState<number>(initialSaved.shufflesLeft);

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
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [timeBonusFlash, setTimeBonusFlash] = useState<boolean>(false);
  const [themeSheetOpen, setThemeSheetOpen] = useState<boolean>(false);
  const [levelMapOpen, setLevelMapOpen] = useState<boolean>(false);
  const [chestRewardPopup, setChestRewardPopup] = useState<ChestReward | null>(null);
  const [snapshot, setSnapshot] = useState<RunSnapshot | null>(null);

  const levelConfig = getLevelConfig(level);
  const [displaySeconds, setDisplaySeconds] = useState<number>(levelConfig.timeLimit);
  const [timeDanger, setTimeDanger] = useState<'ok' | 'warn' | 'danger'>('ok');
  const [liveStars, setLiveStars] = useState<number>(3);

  const totalStars = useMemo(
    () => Object.values(levelStars).reduce((sum, s) => sum + s, 0),
    [levelStars]
  );

  // Refs for 60 FPS loop and instant interaction safety
  const timeLeftRef = useRef<number>(levelConfig.timeLimit);
  const maxTimeRef = useRef<number>(levelConfig.timeLimit);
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
  const levelStarsRef = useRef<Record<number, number>>(levelStars);
  levelStarsRef.current = levelStars;
  const claimedChestsRef = useRef<number>(claimedChests);
  claimedChestsRef.current = claimedChests;
  const lastMatchAtRef = useRef<number | null>(null);
  const maxComboRunRef = useRef<number>(1);
  const pairsClearedRef = useRef<number>(0);
  const animIdRef = useRef<number>(1);

  const pendingCommitTimerRef = useRef<number | null>(null);
  const pendingCommitFnRef = useRef<(() => void) | null>(null);
  const errorTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const bonusFlashTimerRef = useRef<number | null>(null);

  useEffect(() => {
    soundEngine.setMuted(muted);
  }, [muted]);

  useEffect(() => {
    saveProgress({
      bestScore,
      highestLevel,
      levelStars,
      coins,
      claimedChests,
      hintsLeft,
      shufflesLeft,
      theme,
      muted,
    });
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', THEMES[theme].themeColor);
    }
  }, [bestScore, highestLevel, levelStars, coins, claimedChests, hintsLeft, shufflesLeft, theme, muted]);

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
      timeLeftRef.current = cfg.timeLimit;
      maxTimeRef.current = cfg.timeLimit;

      setLevel(clampedLvl);
      setGrid(freshGrid);
      setScore(carryScore);
      setCombo(0);
      setSelected(null);
      setHintPair(null);
      setErrorPair(null);
      setConnection(null);
      setFloatingScores([]);
      setSnapshot(null);
      setThemeSheetOpen(false);
      setLevelMapOpen(false);
      setToastMessage(null);

      syncTimeBarVisual(cfg.timeLimit, cfg.timeLimit);
      setStatus('playing');

      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
    },
    [clearPendingTimers, syncTimeBarVisual]
  );

  // Support ?autostart=1 to boot directly into gameplay
  useEffect(() => {
    if (queryOpts.autostart) {
      startLevel(queryOpts.level ?? 1, 0);
    }
  }, [queryOpts.autostart, queryOpts.level, startLevel]);

  // Countdown loop paused cleanly whenever modal/sheet/map is open
  useEffect(() => {
    if (status !== 'playing' || themeSheetOpen || levelMapOpen || chestRewardPopup) return;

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

      const nextTime = Math.max(0, timeLeftRef.current - dt);
      timeLeftRef.current = nextTime;

      if (now - lastBarSync >= 40 || nextTime <= 0) {
        lastBarSync = now;
        syncTimeBarVisual(nextTime, maxTimeRef.current);
      }

      if (nextTime <= 0) {
        clearPendingTimers();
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
  }, [status, themeSheetOpen, levelMapOpen, chestRewardPopup, syncTimeBarVisual, clearPendingTimers]);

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

  const triggerParticlesAtTile = useCallback((pt: Point, accentColor: string, currentCombo: number) => {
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
  }, []);

  const handleClaimChest = useCallback(() => {
    const nextTarget = (claimedChestsRef.current + 1) * STARS_PER_CHEST;
    const currentTotal = Object.values(levelStarsRef.current).reduce((sum, s) => sum + s, 0);
    if (currentTotal < nextTarget) return;

    const reward = getChestReward(claimedChestsRef.current + 1);
    setClaimedChests((c) => c + 1);
    setCoins((c) => c + reward.coins);
    setHintsLeft((h) => Math.min(99, h + reward.hints));
    setShufflesLeft((s) => Math.min(99, s + reward.shuffles));
    setChestRewardPopup(reward);
    soundEngine.unlock();
    soundEngine.playChestReward();
    haptics.win();
    particleRef.current?.celebrate();
  }, []);

  const handleTileTap = useCallback(
    (point: Point) => {
      soundEngine.unlock();
      if (status !== 'playing' || themeSheetOpen || levelMapOpen) return;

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
      setSelected(null);
      setHintPair(null);

      // +2s Time Bonus
      const nextTime = applyMatchTimeBonus(timeLeftRef.current, maxTimeRef.current);
      timeLeftRef.current = nextTime;
      syncTimeBarVisual(nextTime, maxTimeRef.current);
      setTimeBonusFlash(true);
      if (bonusFlashTimerRef.current) window.clearTimeout(bonusFlashTimerRef.current);
      bonusFlashTimerRef.current = window.setTimeout(() => setTimeBonusFlash(false), 550);

      // Audio + Haptics + Multi-FX Particle Bursts + Starburst Connector
      soundEngine.playMatch(nextCombo);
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
        setConnection(null);

        const remaining = countRemainingTiles(afterGravity);
        if (remaining === 0) {
          gridRef.current = afterGravity;
          setGrid(afterGravity);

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
          // Grant small free booster bonus every 5th level cleared
          if (levelRef.current % 5 === 0) {
            setHintsLeft((h) => Math.min(99, h + 1));
            setShufflesLeft((s) => Math.min(99, s + 1));
          }

          const nextBest = Math.max(bestScoreRef.current, totalScore);
          if (nextBest > bestScoreRef.current) {
            bestScoreRef.current = nextBest;
            setBestScore(nextBest);
          }
          setHighestLevel((hl) => Math.min(TOTAL_LEVELS, Math.max(hl, levelRef.current + 1)));

          soundEngine.playWin();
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
      selected,
      errorPair,
      theme,
      flushPendingCommit,
      syncTimeBarVisual,
      triggerParticlesAtTile,
      showToast,
    ]
  );

  const handleHint = useCallback(() => {
    soundEngine.unlock();
    if (status !== 'playing' || themeSheetOpen || levelMapOpen) return;
    if (pendingCommitFnRef.current) flushPendingCommit();

    if (hintsLeft <= 0) {
      if (coins >= REFILL_COST_COINS) {
        setCoins((c) => c - REFILL_COST_COINS);
        setHintsLeft(2);
        soundEngine.playChestReward();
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
  }, [status, themeSheetOpen, levelMapOpen, hintsLeft, coins, flushPendingCommit, showToast]);

  const handleManualShuffle = useCallback(() => {
    soundEngine.unlock();
    if (status !== 'playing' || themeSheetOpen || levelMapOpen) return;
    if (pendingCommitFnRef.current) flushPendingCommit();

    if (shufflesLeft <= 0) {
      if (coins >= REFILL_COST_COINS) {
        setCoins((c) => c - REFILL_COST_COINS);
        setShufflesLeft(2);
        soundEngine.playChestReward();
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
    soundEngine.playShuffle();
    haptics.shuffle();
    showToast('Dlaždice zamíchány!', 1400);
  }, [status, themeSheetOpen, levelMapOpen, shufflesLeft, coins, flushPendingCommit, showToast]);

  const handleTogglePause = useCallback(() => {
    soundEngine.unlock();
    haptics.tap();
    if (status === 'playing') {
      setThemeSheetOpen(false);
      setStatus('paused');
    } else if (status === 'paused') {
      setStatus('playing');
    }
  }, [status]);

  const handleToggleMute = useCallback(() => {
    soundEngine.unlock();
    setMuted((m) => !m);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (status === 'title' && !levelMapOpen && !chestRewardPopup && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        soundEngine.unlock();
        startLevel(highestLevel, 0);
        return;
      }
      if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
        if (chestRewardPopup) {
          setChestRewardPopup(null);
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
      if (status === 'playing' && !themeSheetOpen && !levelMapOpen) {
        if (e.key === 'h' || e.key === 'H') {
          e.preventDefault();
          handleHint();
        } else if (e.key === 's' || e.key === 'S') {
          e.preventDefault();
          handleManualShuffle();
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
    themeSheetOpen,
    levelMapOpen,
    chestRewardPopup,
    startLevel,
    handleTogglePause,
    handleHint,
    handleManualShuffle,
    handleToggleMute,
  ]);

  const activeTheme = THEMES[theme];
  const timeBarColor =
    timeDanger === 'ok'
      ? '#22E53E'
      : timeDanger === 'warn'
        ? '#FFE01B'
        : '#FF2A44';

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
        {status === 'title' ? (
          <TitleScreen
            selectedTheme={theme}
            highestLevel={highestLevel}
            totalStars={totalStars}
            coins={coins}
            claimedChests={claimedChests}
            muted={muted}
            onSelectTheme={(t) => {
              soundEngine.unlock();
              soundEngine.playTap();
              haptics.tap();
              setTheme(t);
            }}
            onStart={() => {
              soundEngine.unlock();
              soundEngine.playTap();
              haptics.tap();
              startLevel(highestLevel, 0);
            }}
            onOpenMap={() => {
              soundEngine.unlock();
              soundEngine.playTap();
              haptics.tap();
              setLevelMapOpen(true);
            }}
            onClaimChest={handleClaimChest}
            onToggleMute={handleToggleMute}
          />
        ) : (
          <div className="relative flex h-full w-full flex-col overflow-hidden text-white">
            {/* 1. COMPACT TOP HUD */}
            <header
              className="shrink-0 safe-top px-3 pb-2 border-b"
              style={{
                backgroundColor: activeTheme.hudBg,
                borderColor: activeTheme.hudBorder,
              }}
            >
              <div className="flex items-center justify-between gap-2">
                {/* Level + Gravity Indicator */}
                <div className="flex items-center gap-2 min-w-0">
                  <div className="flex flex-col leading-none">
                    <span className="text-[10px] font-bold text-white/60">LVL</span>
                    <span
                      data-testid="hud-level"
                      className="font-display text-xl font-bold tabular-nums text-white"
                    >
                      {level}
                    </span>
                  </div>

                  <div
                    title={`${levelConfig.gravityLabel} · ${levelConfig.shapeLabel}`}
                    aria-label={`Gravitace: ${levelConfig.gravityLabel}`}
                    className="flex items-center gap-1 rounded-lg border border-white/12 bg-white/10 px-2 py-1 text-[11px] font-bold text-white"
                  >
                    <GravityIcon mode={levelConfig.gravity} className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                    <span className="truncate max-w-[68px]">{levelConfig.gravityShort}</span>
                  </div>
                </div>

                {/* Score + Coins + Live Combo Badge */}
                <div className="flex flex-col items-center leading-none">
                  <div className="flex items-center gap-1.5">
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-yellow-300 tabular-nums">
                      <Coins className="h-3 w-3" />
                      {coins}
                    </span>
                    {combo >= 2 && (
                      <span
                        data-testid="hud-combo"
                        className="font-display rounded-md bg-amber-400 px-1.5 py-0.5 text-[11px] font-bold text-slate-950 leading-none shadow-sm"
                      >
                        x{combo}!
                      </span>
                    )}
                  </div>
                  <span
                    data-testid="hud-score"
                    className="font-display text-2xl font-bold tabular-nums text-white"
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
                    className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/12 bg-white/10 text-white transition hover:bg-white/20 active:scale-95"
                  >
                    {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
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
                    className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/12 bg-white/10 text-white transition hover:bg-white/20 active:scale-95"
                  >
                    <Pause className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* Full-Width Time Bar with Original 3-Star Milestones */}
              <div className="mt-2 flex items-center gap-2">
                <div className="relative h-3 flex-1 rounded-full bg-black/55 p-[2px]">
                  <div className="h-full w-full overflow-hidden rounded-full">
                    <div
                      ref={timeBarRef}
                      data-testid="time-bar"
                      className={`h-full w-full origin-left rounded-full transition-[transform,background-color] duration-100 ease-linear ${
                        timeDanger === 'danger' ? 'animate-time-danger' : ''
                      }`}
                      style={{
                        backgroundColor: timeBarColor,
                        transform: 'scaleX(1)',
                      }}
                    />
                  </div>
                  {/* 2-star & 3-star milestone markers */}
                  <Star
                    aria-hidden="true"
                    className={`pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-3.5 w-3.5 transition-opacity ${
                      liveStars >= 2
                        ? 'fill-amber-300 text-amber-500 opacity-100'
                        : 'fill-slate-600 text-slate-800 opacity-45'
                    }`}
                    style={{ left: '24%' }}
                  />
                  <Star
                    aria-hidden="true"
                    className={`pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-3.5 w-3.5 transition-opacity ${
                      liveStars >= 3
                        ? 'fill-amber-300 text-amber-500 opacity-100'
                        : 'fill-slate-600 text-slate-800 opacity-45'
                    }`}
                    style={{ left: '52%' }}
                  />
                </div>
                <div className="flex items-center gap-1 shrink-0 min-w-[46px] justify-end">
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
                </div>
              </div>
            </header>

            {/* 2. CENTER: ORIGINAL-STYLE RESPONSIVE PORTRAIT BOARD */}
            <GameBoard
              grid={grid}
              rows={levelConfig.rows}
              cols={levelConfig.cols}
              theme={theme}
              selected={selected}
              hintPair={hintPair}
              errorPair={errorPair}
              connection={connection}
              floatingScores={floatingScores}
              obscured={status === 'paused'}
              onTileTap={handleTileTap}
              particleRef={particleRef}
              boardSurfaceRef={boardSurfaceRef}
            />

            {/* Toast Notification */}
            {toastMessage && (
              <div
                role="status"
                aria-live="polite"
                className="pointer-events-none absolute top-24 left-1/2 z-40 -translate-x-1/2 whitespace-nowrap rounded-2xl border border-amber-300/60 bg-[#121938]/95 px-4 py-2 text-sm font-bold text-amber-200 shadow-2xl"
              >
                {toastMessage}
              </div>
            )}

            {/* 3. FIXED BOTTOM THUMB ZONE: Clean Vertical Icon + Label + Tucked Counter Badge (zero overflow on any width!) */}
            <footer
              className="shrink-0 safe-bottom border-t px-3 pt-2"
              style={{
                backgroundColor: activeTheme.hudBg,
                borderColor: activeTheme.hudBorder,
              }}
            >
              <div className="grid grid-cols-3 gap-2.5">
                <button
                  type="button"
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
                  className={`relative flex min-h-[54px] flex-col items-center justify-center gap-0.5 overflow-hidden rounded-2xl border-2 px-2 py-1.5 transition active:scale-95 ${
                    hintsLeft > 0
                      ? 'border-amber-400/70 bg-amber-400/20 text-amber-50 hover:bg-amber-400/30 shadow-[0_3px_0_rgba(180,83,9,0.7)]'
                      : 'border-white/15 bg-white/8 text-white/65'
                  }`}
                >
                  <Lightbulb className="h-5 w-5 text-amber-300 shrink-0" />
                  <span className="text-[11px] font-bold leading-none whitespace-nowrap">
                    Nápověda
                  </span>
                  <span
                    data-testid="hint-count"
                    className={`font-display absolute top-1 right-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full px-1 text-[11px] font-bold leading-none tabular-nums ${
                      hintsLeft > 0
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-yellow-300/25 text-yellow-200'
                    }`}
                  >
                    {hintsLeft > 0 ? hintsLeft : '+'}
                  </span>
                </button>

                <button
                  type="button"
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
                  className={`relative flex min-h-[54px] flex-col items-center justify-center gap-0.5 overflow-hidden rounded-2xl border-2 px-2 py-1.5 transition active:scale-95 ${
                    shufflesLeft > 0
                      ? 'border-sky-400/70 bg-sky-400/20 text-sky-50 hover:bg-sky-400/30 shadow-[0_3px_0_rgba(3,105,161,0.7)]'
                      : 'border-white/15 bg-white/8 text-white/65'
                  }`}
                >
                  <Shuffle className="h-5 w-5 text-sky-300 shrink-0" />
                  <span className="text-[11px] font-bold leading-none whitespace-nowrap">
                    Zamíchat
                  </span>
                  <span
                    data-testid="shuffle-count"
                    className={`font-display absolute top-1 right-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full px-1 text-[11px] font-bold leading-none tabular-nums ${
                      shufflesLeft > 0
                        ? 'bg-sky-400 text-slate-950'
                        : 'bg-sky-300/25 text-sky-200'
                    }`}
                  >
                    {shufflesLeft > 0 ? shufflesLeft : '+'}
                  </span>
                </button>

                <button
                  type="button"
                  aria-label="Změnit téma"
                  onPointerDown={(e) => {
                    if (e.button !== 0 && e.pointerType === 'mouse') return;
                    soundEngine.unlock();
                    soundEngine.playTap();
                    haptics.tap();
                    setThemeSheetOpen(true);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setThemeSheetOpen(true);
                    }
                  }}
                  className="relative flex min-h-[54px] flex-col items-center justify-center gap-0.5 overflow-hidden rounded-2xl border-2 border-fuchsia-400/60 bg-fuchsia-500/20 px-2 py-1.5 text-fuchsia-50 shadow-[0_3px_0_rgba(134,25,143,0.7)] transition hover:bg-fuchsia-500/30 active:scale-95"
                >
                  <Palette className="h-5 w-5 text-fuchsia-300 shrink-0" />
                  <span className="text-[11px] font-bold leading-none whitespace-nowrap">
                    Téma
                  </span>
                </button>
              </div>
            </footer>
          </div>
        )}

        {/* Modals: Pause, Victory, Game Over, Theme Switcher, Chest Celebration */}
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
          onResume={() => {
            soundEngine.unlock();
            soundEngine.playTap();
            haptics.tap();
            setStatus('playing');
          }}
          onRestartLevel={() => {
            soundEngine.unlock();
            soundEngine.playTap();
            haptics.tap();
            startLevel(level, status === 'game_over' ? 0 : score);
          }}
          onNextLevel={() => {
            soundEngine.unlock();
            soundEngine.playTap();
            haptics.tap();
            startLevel(Math.min(TOTAL_LEVELS, level + 1), score);
          }}
          onGoHome={() => {
            clearPendingTimers();
            soundEngine.unlock();
            soundEngine.playTap();
            haptics.tap();
            setLevelMapOpen(false);
            setStatus('title');
          }}
          onOpenMap={() => {
            soundEngine.unlock();
            soundEngine.playTap();
            haptics.tap();
            setLevelMapOpen(true);
          }}
          onClaimChest={handleClaimChest}
          onCloseChestPopup={() => setChestRewardPopup(null)}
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
            soundEngine.playTap();
            haptics.tap();
            startLevel(lvl, 0);
          }}
          onClaimChest={handleClaimChest}
          onClose={() => setLevelMapOpen(false)}
        />
      </main>
    </div>
  );
}
