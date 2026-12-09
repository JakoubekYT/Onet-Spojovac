import React from 'react';
import { getLevelConfig, STARS_PER_CHEST, TOTAL_LEVELS, WORLD_CHAPTERS } from '../game/engine';
import { THEMES } from '../game/themes';
import type { ThemeId } from '../game/types';
import { EmojiIcon } from './EmojiIcon';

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
      className="absolute inset-0 z-50 flex flex-col bg-gradient-to-b from-[#131d4a]/98 to-[#080d20]/99 text-white backdrop-blur-xs"
    >
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between border-b border-white/15 px-4 pt-4 pb-3 safe-top">
        <div>
          <div className="flex items-center gap-2">
            <EmojiIcon symbol="🗺️" size="text-2xl" />
            <h2 className="font-display text-xl font-bold tracking-tight">Svět 100 levelů</h2>
          </div>
          <div className="mt-1 flex items-center gap-2.5 text-xs font-bold text-white/80 tabular-nums">
            <span className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-black/30 px-2 py-0.5 text-amber-200">
              <EmojiIcon symbol="⭐" size="text-xs" />
              {totalStars} / {TOTAL_LEVELS * 3}
            </span>
            <span className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-black/30 px-2 py-0.5 text-yellow-200">
              <EmojiIcon symbol="🪙" size="text-xs" />
              {coins.toLocaleString('cs-CZ')}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Zavřít mapu levelů"
          className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/18 bg-white/12 transition hover:bg-white/22 active:scale-95"
        >
          <EmojiIcon symbol="✖️" size="text-base" />
        </button>
      </div>

      {/* Reward Chest Progress Strip */}
      <div className="shrink-0 border-b border-white/12 bg-indigo-950/75 px-4 py-2.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border ${
                canClaimChest
                  ? 'border-amber-200 bg-gradient-to-b from-amber-300 to-amber-500 shadow-[0_0_18px_rgba(255,214,10,0.65)]'
                  : 'border-amber-300/25 bg-amber-400/15'
              }`}
            >
              <EmojiIcon symbol="🎁" size="text-2xl" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-white">
                Truhla odměn #{claimedChests + 1}
              </div>
              <div className="text-[11px] text-white/75 tabular-nums">
                {canClaimChest
                  ? 'Připraveno: +mince, +2 nápovědy, +2 míchání, +1 mráz!'
                  : `${starsIntoCurrentChest} / ${STARS_PER_CHEST} hvězd k odemčení`}
              </div>
            </div>
          </div>

          {canClaimChest ? (
            <button
              type="button"
              onClick={onClaimChest}
              className="btn-arcade-shine font-display shrink-0 min-h-[42px] rounded-xl bg-amber-400 px-3.5 text-xs font-bold text-slate-950 shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_3px_0_#b45309] transition hover:bg-amber-300 active:scale-95 whitespace-nowrap"
            >
              Otevřít!
            </button>
          ) : (
            <div className="w-20 shrink-0">
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-black/50 p-[1px]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 transition-all duration-300"
                  style={{ width: `${chestPercent}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Scrollable 10-Chapter World Campaign Grid */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
        {WORLD_CHAPTERS.map((chapter) => {
          const chapterUnlocked = highestLevel >= chapter.startLevel;
          let chapterStars = 0;
          for (let l = chapter.startLevel; l <= chapter.endLevel; l++) {
            chapterStars += levelStars[l] ?? 0;
          }

          return (
            <section
              key={chapter.id}
              className={`rounded-3xl border p-3 transition ${
                chapterUnlocked
                  ? 'border-white/15 bg-white/[0.06] shadow-inner'
                  : 'border-white/8 bg-black/22 opacity-80'
              }`}
            >
              {/* Chapter Header */}
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-black/30"
                    style={
                      chapterUnlocked
                        ? { boxShadow: `0 0 12px ${chapter.accent}44` }
                        : undefined
                    }
                  >
                    <EmojiIcon symbol={chapter.emoji} size="text-base" dimmed={!chapterUnlocked} />
                  </span>
                  <div className="min-w-0">
                    <div className="font-display text-sm font-bold leading-tight text-white truncate">
                      {chapter.id}. {chapter.title}
                    </div>
                    <div className="text-[10px] font-semibold text-white/55">
                      Levely {chapter.startLevel}–{chapter.endLevel}
                    </div>
                  </div>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-white/10 bg-black/30 px-2 py-0.5 text-[11px] font-bold text-amber-200 tabular-nums">
                  <EmojiIcon symbol="⭐" size="text-xs" dimmed={chapterStars === 0} />
                  {chapterStars}/30
                </span>
              </div>

              {/* 10 Levels in Chapter (2 rows x 5 cols) */}
              <div className="grid grid-cols-5 gap-2">
                {Array.from({ length: 10 }, (_, offset) => {
                  const lvl = chapter.startLevel + offset;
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
                      title={`${cfg.shapeLabel} · ${cfg.gravityLabel}`}
                      aria-label={
                        unlocked
                          ? `Level ${lvl}, ${cfg.shapeLabel}, ${stars} hvězd`
                          : `Level ${lvl} zamčený`
                      }
                      className={`relative flex min-h-[58px] flex-col items-center justify-center rounded-2xl border-2 px-1 py-1.5 transition active:scale-95 ${
                        !unlocked
                          ? 'border-white/8 bg-white/4 text-white/30 cursor-not-allowed'
                          : isCurrent
                            ? 'border-amber-300 bg-amber-400/25 text-white shadow-[0_0_16px_rgba(255,196,0,0.45)]'
                            : cfg.isMilestone
                              ? 'border-fuchsia-400/65 bg-fuchsia-500/22 text-white hover:bg-fuchsia-500/32'
                              : 'border-white/16 bg-white/10 text-white hover:bg-white/18'
                      }`}
                    >
                      {cfg.isMilestone && (
                        <span className="absolute -top-2 right-0.5" aria-hidden="true">
                          <EmojiIcon symbol="👑" size="text-xs" dimmed={!unlocked} />
                        </span>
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
                              <EmojiIcon
                                key={s}
                                symbol="⭐"
                                size="text-[10px]"
                                dimmed={s > stars}
                              />
                            ))}
                          </div>
                        </>
                      ) : (
                        <>
                          <EmojiIcon symbol="🔒" size="text-xs" dimmed />
                          <span className="mt-0.5 text-[10px] font-semibold tabular-nums">
                            {lvl}
                          </span>
                        </>
                      )}
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
        <div className="h-3" />
      </div>
    </div>
  );
};
