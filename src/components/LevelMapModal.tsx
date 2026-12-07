import React from 'react';
import { Coins, Crown, Gift, Lock, Star, X } from 'lucide-react';
import { getLevelConfig, STARS_PER_CHEST, TOTAL_LEVELS } from '../game/engine';
import { THEMES } from '../game/themes';
import type { ThemeId } from '../game/types';

interface LevelMapModalProps {
  open: boolean;
  theme: ThemeId;
  highestLevel: number;
  currentLevel: number;
  levelStars: Record<number, number>;
  totalStars: number;
  coins: number;
  claimedChests: number;
  onSelectLevel: (level: number) => void;
  onClaimChest: () => void;
  onClose: () => void;
}

export const LevelMapModal: React.FC<LevelMapModalProps> = ({
  open,
  theme,
  highestLevel,
  currentLevel,
  levelStars,
  totalStars,
  coins,
  claimedChests,
  onSelectLevel,
  onClaimChest,
  onClose,
}) => {
  if (!open) return null;

  const activeTheme = THEMES[theme];
  const nextChestTarget = (claimedChests + 1) * STARS_PER_CHEST;
  const canClaimChest = totalStars >= nextChestTarget;
  const starsIntoCurrentChest = canClaimChest
    ? STARS_PER_CHEST
    : Math.max(0, totalStars - claimedChests * STARS_PER_CHEST);
  const chestPercent = Math.min(100, Math.round((starsIntoCurrentChest / STARS_PER_CHEST) * 100));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mapa 100 levelů"
      className="absolute inset-0 z-50 flex flex-col bg-[#0b1024]/95 text-white"
    >
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between border-b border-white/15 px-4 pt-4 pb-3 safe-top">
        <div>
          <h2 className="font-display text-xl font-bold tracking-tight">Mapa 100 levelů</h2>
          <div className="mt-0.5 flex items-center gap-3 text-xs font-semibold text-white/75 tabular-nums">
            <span className="inline-flex items-center gap-1 text-amber-300">
              <Star className="h-3.5 w-3.5 fill-amber-300" />
              {totalStars} / {TOTAL_LEVELS * 3}
            </span>
            <span className="inline-flex items-center gap-1 text-yellow-300">
              <Coins className="h-3.5 w-3.5" />
              {coins.toLocaleString('cs-CZ')}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Zavřít mapu levelů"
          className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20 active:scale-95"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Reward Chest Progress Strip */}
      <div className="shrink-0 border-b border-white/10 bg-indigo-950/70 px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                canClaimChest
                  ? 'bg-amber-400 text-slate-950 shadow-[0_0_16px_rgba(255,214,10,0.65)]'
                  : 'bg-amber-400/15 text-amber-300'
              }`}
            >
              <Gift className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-white">
                Truhla odměn #{claimedChests + 1}
              </div>
              <div className="text-[11px] text-white/70 tabular-nums">
                {canClaimChest
                  ? 'Připraveno: +mince, +2 nápovědy, +2 míchání!'
                  : `${starsIntoCurrentChest} / ${STARS_PER_CHEST} hvězd k odemčení`}
              </div>
            </div>
          </div>

          {canClaimChest ? (
            <button
              type="button"
              onClick={onClaimChest}
              className="font-display shrink-0 min-h-[40px] rounded-xl bg-amber-400 px-3.5 text-xs font-bold text-slate-950 shadow-md transition hover:bg-amber-300 active:scale-95 whitespace-nowrap"
            >
              Otevřít!
            </button>
          ) : (
            <div className="w-20 shrink-0">
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-black/50">
                <div
                  className="h-full rounded-full bg-amber-400 transition-all duration-300"
                  style={{ width: `${chestPercent}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Scrollable 100-Level Grid */}
      <div className="flex-1 overflow-y-auto px-3 py-3">
        <div className="grid grid-cols-5 gap-2 pb-6">
          {Array.from({ length: TOTAL_LEVELS }, (_, idx) => {
            const lvl = idx + 1;
            const unlocked = lvl <= highestLevel;
            const stars = levelStars[lvl] ?? 0;
            const isCurrent = lvl === currentLevel;
            const cfg = getLevelConfig(lvl);

            return (
              <button
                key={lvl}
                type="button"
                disabled={!unlocked}
                onClick={() => onSelectLevel(lvl)}
                aria-label={
                  unlocked
                    ? `Level ${lvl}, ${cfg.shapeLabel}, ${stars} hvězd`
                    : `Level ${lvl} zamčený`
                }
                className={`relative flex min-h-[60px] flex-col items-center justify-center rounded-2xl border-2 px-1 py-1.5 transition active:scale-95 ${
                  !unlocked
                    ? 'border-white/8 bg-white/4 text-white/30 cursor-not-allowed'
                    : isCurrent
                      ? 'border-amber-300 bg-amber-400/25 text-white shadow-[0_0_14px_rgba(255,196,0,0.4)]'
                      : cfg.isMilestone
                        ? 'border-fuchsia-400/60 bg-fuchsia-500/20 text-white hover:bg-fuchsia-500/30'
                        : 'border-white/15 bg-white/10 text-white hover:bg-white/18'
                }`}
              >
                {cfg.isMilestone && (
                  <Crown
                    className={`absolute -top-2 right-1 h-3.5 w-3.5 ${
                      unlocked ? 'text-amber-300 fill-amber-300' : 'text-white/25'
                    }`}
                    aria-hidden="true"
                  />
                )}

                {unlocked ? (
                  <>
                    <span
                      className="font-display text-base font-bold leading-none tabular-nums"
                      style={isCurrent ? { color: activeTheme.accentHex } : undefined}
                    >
                      {lvl}
                    </span>
                    <div className="mt-1 flex items-center gap-0.5" aria-hidden="true">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          className={`h-2.5 w-2.5 ${
                            s <= stars
                              ? 'fill-amber-300 text-amber-300'
                              : 'text-white/25'
                          }`}
                        />
                      ))}
                    </div>
                  </>
                ) : (
                  <>
                    <Lock className="h-3.5 w-3.5 opacity-60" />
                    <span className="mt-0.5 text-[10px] font-semibold tabular-nums">
                      {lvl}
                    </span>
                  </>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
