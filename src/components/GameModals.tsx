import React from 'react';
import {
  ArrowRight,
  Coins,
  Gift,
  Home,
  Map as MapIcon,
  Play,
  RotateCcw,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { STARS_PER_CHEST, TOTAL_LEVELS } from '../game/engine';
import { THEMES, THEME_LIST } from '../game/themes';
import type { ChestReward, GameStatus, RunSnapshot, ThemeId } from '../game/types';
import { TileArtwork } from './art/TileArtwork';

interface GameModalsProps {
  status: GameStatus;
  theme: ThemeId;
  level: number;
  score: number;
  totalStars: number;
  claimedChests: number;
  snapshot: RunSnapshot | null;
  themeSheetOpen: boolean;
  chestRewardPopup: ChestReward | null;
  onResume: () => void;
  onRestartLevel: () => void;
  onNextLevel: () => void;
  onGoHome: () => void;
  onOpenMap: () => void;
  onClaimChest: () => void;
  onCloseChestPopup: () => void;
  onSelectTheme: (theme: ThemeId) => void;
  onCloseThemeSheet: () => void;
}

export const GameModals: React.FC<GameModalsProps> = ({
  status,
  theme,
  level,
  score,
  totalStars,
  claimedChests,
  snapshot,
  themeSheetOpen,
  chestRewardPopup,
  onResume,
  onRestartLevel,
  onNextLevel,
  onGoHome,
  onOpenMap,
  onClaimChest,
  onCloseChestPopup,
  onSelectTheme,
  onCloseThemeSheet,
}) => {
  const activeTheme = THEMES[theme];

  // Reward Chest Celebration Modal (takes top priority when opened)
  if (chestRewardPopup) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Odměna z truhly"
        className="absolute inset-0 z-[60] flex items-center justify-center bg-black/78 p-5"
      >
        <div className="w-full max-w-xs rounded-3xl border-2 border-amber-300/70 bg-[#131a3a] p-6 text-center text-white shadow-[0_0_40px_rgba(255,204,0,0.35)]">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-400 text-slate-950 shadow-lg">
            <Gift className="h-9 w-9" />
          </div>
          <h2 className="font-display mt-3 text-2xl font-bold text-amber-300">
            Truhla odměn!
          </h2>
          <p className="mt-1 text-xs text-white/75">
            Skvělá práce za nasbírané hvězdy!
          </p>

          <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-white/8 p-3">
            <div>
              <div className="text-[11px] text-white/60">Mince</div>
              <div className="font-display text-lg font-bold tabular-nums text-yellow-300">
                +{chestRewardPopup.coins}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-white/60">Nápověda</div>
              <div className="font-display text-lg font-bold tabular-nums text-amber-300">
                +{chestRewardPopup.hints}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-white/60">Zamíchat</div>
              <div className="font-display text-lg font-bold tabular-nums text-sky-300">
                +{chestRewardPopup.shuffles}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseChestPopup}
            className="font-display mt-5 flex min-h-[48px] w-full items-center justify-center rounded-2xl bg-amber-400 text-base font-bold text-slate-950 shadow-lg transition hover:bg-amber-300 active:scale-95"
          >
            Vyzvednout!
          </button>
        </div>
      </div>
    );
  }

  if (themeSheetOpen && status === 'playing') {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Změna tématu"
        className="absolute inset-0 z-50 flex items-end justify-center bg-black/70 p-3"
      >
        <div className="w-full rounded-3xl border border-white/15 bg-[#121938] p-5 text-white shadow-2xl">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold">Změnit téma dlaždic</h2>
            <button
              type="button"
              onClick={onCloseThemeSheet}
              aria-label="Zavřít výběr tématu"
              className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <p className="mt-1 text-xs text-white/70">
            Rozehraná partie zůstane zachována.
          </p>

          <div className="mt-4 grid grid-cols-3 gap-2.5">
            {THEME_LIST.map((t) => {
              const isCurrent = t.id === theme;
              const previewIdx = t.previewIndices[0];
              const spec = t.tiles[previewIdx];
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    onSelectTheme(t.id);
                    onCloseThemeSheet();
                  }}
                  className={`flex min-h-[104px] flex-col items-center justify-center gap-1.5 rounded-2xl border-2 p-2.5 transition active:scale-95 ${
                    isCurrent
                      ? 'border-amber-300 bg-white/18'
                      : 'border-white/12 bg-white/5 hover:bg-white/12'
                  }`}
                >
                  <div
                    className="h-13 w-13 rounded-xl p-1"
                    style={{
                      background: `linear-gradient(180deg, #FFFFFF 0%, ${spec.bg} 55%, #FCECC2 100%)`,
                      border: '1.5px solid #2A2E45',
                      boxShadow: 'inset 0 1.5px 0 #FFFFFF, 0 3px 0 #D6BC88',
                    }}
                  >
                    <TileArtwork theme={t.id} typeIndex={previewIdx} />
                  </div>
                  <span className="font-display text-sm font-bold whitespace-nowrap">
                    {t.shortName}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  if (status === 'paused') {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Hra pozastavena"
        className="absolute inset-0 z-50 flex items-center justify-center bg-black/75 p-5"
      >
        <div className="w-full max-w-xs rounded-3xl border border-white/20 bg-[#121938] p-6 text-center text-white shadow-2xl">
          <h2 className="font-display text-2xl font-bold">Pauza</h2>
          <p className="mt-1 text-xs text-white/75">
            Level {level} · Skóre <span className="tabular-nums font-bold text-amber-300">{score.toLocaleString('cs-CZ')}</span>
          </p>
          <p className="mt-1.5 text-xs text-white/55">
            Dlaždice jsou během pauzy skryté.
          </p>

          <div className="mt-5 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onResume}
              className="font-display flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl text-base font-bold text-slate-950 transition active:scale-95"
              style={{
                backgroundColor: activeTheme.accentHex,
                boxShadow: `0 4px 0 ${activeTheme.accentDarkHex}`,
              }}
            >
              <Play className="h-5 w-5 fill-slate-950" />
              Pokračovat
            </button>

            <button
              type="button"
              onClick={onRestartLevel}
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/10 text-sm font-semibold text-white transition hover:bg-white/15 active:scale-95"
            >
              <RotateCcw className="h-4 w-4" />
              Restartovat level
            </button>

            <button
              type="button"
              onClick={onOpenMap}
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/10 text-sm font-semibold text-white transition hover:bg-white/15 active:scale-95"
            >
              <MapIcon className="h-4 w-4 text-amber-300" />
              Mapa 100 levelů
            </button>

            <button
              type="button"
              onClick={onGoHome}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl text-sm font-semibold text-white/70 transition hover:bg-white/10 active:scale-95"
            >
              <Home className="h-4 w-4" />
              Hlavní menu
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (status === 'level_clear' && snapshot) {
    const nextChestTarget = (claimedChests + 1) * STARS_PER_CHEST;
    const canClaimChest = totalStars >= nextChestTarget;
    const hasNextLevel = snapshot.level < TOTAL_LEVELS;

    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Level dokončen"
        className="absolute inset-0 z-50 flex items-center justify-center bg-black/78 p-5"
      >
        <div className="w-full max-w-xs rounded-3xl border-2 border-amber-300/50 bg-[#131a3a] p-6 text-center text-white shadow-2xl">
          {/* 3-Star Rating Row */}
          <div className="flex items-center justify-center gap-2" aria-label={`Získáno ${snapshot.starsEarned} ze 3 hvězd`}>
            {[1, 2, 3].map((s) => (
              <Star
                key={s}
                className={`${s === 2 ? 'h-12 w-12 -mt-3' : 'h-9 w-9'} ${
                  s <= snapshot.starsEarned
                    ? 'fill-amber-300 text-amber-400 drop-shadow-[0_0_12px_rgba(255,214,10,0.75)]'
                    : 'text-white/20'
                }`}
              />
            ))}
          </div>

          <h2 className="font-display mt-2 text-2xl font-bold">
            Level {snapshot.level} splněn!
          </h2>

          {/* Coins earned badge */}
          <div className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-yellow-400/15 px-3 py-1 text-sm font-bold text-yellow-300 tabular-nums">
            <Coins className="h-4 w-4" />
            +{snapshot.coinsEarned} mincí
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2 rounded-2xl bg-white/8 p-3">
            <div>
              <div className="text-[11px] text-white/60">Skóre</div>
              <div className="font-display text-base font-bold tabular-nums text-white">
                {snapshot.score.toLocaleString('cs-CZ')}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-white/60">Čas bonus</div>
              <div className="font-display text-base font-bold tabular-nums text-emerald-400">
                +{snapshot.timeBonus}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-white/60">Max Combo</div>
              <div className="font-display text-base font-bold tabular-nums text-amber-300">
                x{Math.max(1, snapshot.maxCombo)}
              </div>
            </div>
          </div>

          {canClaimChest && (
            <button
              type="button"
              onClick={onClaimChest}
              className="mt-3 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border border-amber-300 bg-amber-400/20 text-sm font-bold text-amber-200 transition hover:bg-amber-400/30 active:scale-95"
            >
              <Gift className="h-4 w-4 text-amber-300" />
              Otevřít Truhlu odměn!
            </button>
          )}

          <div className="mt-4 flex flex-col gap-2">
            {hasNextLevel ? (
              <button
                type="button"
                data-start="true"
                onClick={onNextLevel}
                className="font-display flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl text-base font-bold text-slate-950 transition active:scale-95"
                style={{
                  backgroundColor: activeTheme.accentHex,
                  boxShadow: `0 4px 0 ${activeTheme.accentDarkHex}`,
                }}
              >
                Další level ({snapshot.level + 1})
                <ArrowRight className="h-5 w-5" />
              </button>
            ) : (
              <button
                type="button"
                data-start="true"
                onClick={onOpenMap}
                className="font-display flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl text-base font-bold text-slate-950 transition active:scale-95"
                style={{
                  backgroundColor: activeTheme.accentHex,
                  boxShadow: `0 4px 0 ${activeTheme.accentDarkHex}`,
                }}
              >
                Všech 100 levelů hotovo!
              </button>
            )}

            <button
              type="button"
              onClick={onOpenMap}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl text-sm font-semibold text-white/75 hover:bg-white/10"
            >
              <MapIcon className="h-4 w-4" />
              Mapa levelů
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (status === 'game_over' && snapshot) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Čas vypršel"
        className="absolute inset-0 z-50 flex items-center justify-center bg-black/78 p-5"
      >
        <div className="w-full max-w-xs rounded-3xl border border-rose-400/40 bg-[#131a3a] p-6 text-center text-white shadow-2xl">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/20 text-rose-400">
            <Sparkles className="h-7 w-7" />
          </div>
          <h2 className="font-display mt-3 text-2xl font-bold">Čas vypršel!</h2>
          <p className="mt-1 text-xs text-white/70">
            Zkus to znovu — každé spojení přidá +2s!
          </p>

          <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-white/8 p-3">
            <div>
              <div className="text-[11px] text-white/60">Level</div>
              <div className="font-display text-base font-bold tabular-nums text-white">
                {snapshot.level}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-white/60">Skóre</div>
              <div className="font-display text-base font-bold tabular-nums text-amber-300">
                {snapshot.score.toLocaleString('cs-CZ')}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-white/60">Rekord</div>
              <div className="font-display text-base font-bold tabular-nums text-emerald-400">
                {snapshot.bestScore.toLocaleString('cs-CZ')}
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-2.5">
            <button
              type="button"
              data-start="true"
              onClick={onRestartLevel}
              className="font-display flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl text-base font-bold text-slate-950 transition active:scale-95"
              style={{
                backgroundColor: activeTheme.accentHex,
                boxShadow: `0 4px 0 ${activeTheme.accentDarkHex}`,
              }}
            >
              <RotateCcw className="h-5 w-5" />
              Zkusit level {snapshot.level} znovu
            </button>

            <button
              type="button"
              onClick={onGoHome}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl text-sm font-semibold text-white/75 hover:bg-white/10"
            >
              <Home className="h-4 w-4" />
              Hlavní menu
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};
