import React from 'react';
import { STARS_PER_CHEST, TOTAL_LEVELS } from '../game/engine';
import { THEMES, THEME_LIST } from '../game/themes';
import type { ChestReward, DailyReward, GameStatus, RunSnapshot, ThemeId } from '../game/types';
import { TileArtwork } from './art/TileArtwork';
import { EmojiIcon } from './EmojiIcon';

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
  dailyRewardPopup: DailyReward | null;
  onResume: () => void;
  onRestartLevel: () => void;
  onNextLevel: () => void;
  onGoHome: () => void;
  onOpenMap: () => void;
  onOpenSettings: () => void;
  onClaimChest: () => void;
  onCloseChestPopup: () => void;
  onCloseDailyPopup: () => void;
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
  dailyRewardPopup,
  onResume,
  onRestartLevel,
  onNextLevel,
  onGoHome,
  onOpenMap,
  onOpenSettings,
  onClaimChest,
  onCloseChestPopup,
  onCloseDailyPopup,
  onSelectTheme,
  onCloseThemeSheet,
}) => {
  const activeTheme = THEMES[theme];

  // Daily Streak Reward Celebration Modal
  if (dailyRewardPopup) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Denní dárek"
        className="absolute inset-0 z-[65] flex items-center justify-center bg-black/82 p-5 backdrop-blur-xs"
      >
        <div className="animate-modal-pop w-full max-w-xs rounded-3xl border-2 border-emerald-300/80 bg-gradient-to-b from-[#173c57] to-[#0e1936] p-6 text-center text-white shadow-[0_0_54px_rgba(52,211,153,0.42)]">
          <div className="mx-auto flex h-18 w-18 items-center justify-center rounded-2xl bg-gradient-to-b from-emerald-300 to-teal-500 shadow-[inset_0_2px_0_rgba(255,255,255,0.6),0_6px_0_#0f766e]">
            <EmojiIcon symbol="📅" size="text-4xl" />
          </div>
          <h2 className="font-display mt-4 text-2xl font-bold text-emerald-300">
            Denní dárek · Den {dailyRewardPopup.day}!
          </h2>
          <p className="mt-1 text-xs text-white/75">
            Vracej se každý den pro větší odměny!
          </p>

          {/* 7-day progress pips */}
          <div className="mt-3 flex items-center justify-center gap-1.5">
            {[1, 2, 3, 4, 5, 6, 7].map((d) => {
              const reached = d <= dailyRewardPopup.day;
              const isToday = d === dailyRewardPopup.day;
              return (
                <div
                  key={d}
                  className={`flex h-7 w-7 items-center justify-center rounded-xl text-[11px] font-bold tabular-nums border ${
                    isToday
                      ? 'border-amber-300 bg-amber-400 text-slate-950 shadow-[0_0_12px_rgba(255,214,10,0.6)] scale-110'
                      : reached
                        ? 'border-emerald-300/60 bg-emerald-500/35 text-emerald-100'
                        : 'border-white/12 bg-black/28 text-white/45'
                  }`}
                >
                  {d}
                </div>
              );
            })}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 rounded-2xl border border-white/12 bg-black/28 p-3">
            <div className="flex items-center justify-center gap-1.5 rounded-xl bg-white/5 py-1.5">
              <EmojiIcon symbol="🪙" size="text-base" />
              <span className="font-display text-base font-bold tabular-nums text-yellow-300">
                +{dailyRewardPopup.coins}
              </span>
            </div>
            <div className="flex items-center justify-center gap-1.5 rounded-xl bg-white/5 py-1.5">
              <EmojiIcon symbol="💡" size="text-base" />
              <span className="font-display text-base font-bold tabular-nums text-amber-300">
                +{dailyRewardPopup.hints}
              </span>
            </div>
            <div className="flex items-center justify-center gap-1.5 rounded-xl bg-white/5 py-1.5">
              <EmojiIcon symbol="🔀" size="text-base" />
              <span className="font-display text-base font-bold tabular-nums text-sky-300">
                +{dailyRewardPopup.shuffles}
              </span>
            </div>
            <div className="flex items-center justify-center gap-1.5 rounded-xl bg-white/5 py-1.5">
              <EmojiIcon symbol="❄️" size="text-base" />
              <span className="font-display text-base font-bold tabular-nums text-cyan-300">
                +{dailyRewardPopup.freezes}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseDailyPopup}
            className="btn-arcade-shine font-display mt-5 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-emerald-400 text-base font-bold text-slate-950 shadow-[inset_0_2px_0_rgba(255,255,255,0.5),0_4px_0_#0f766e] transition hover:bg-emerald-300 active:translate-y-0.5 active:scale-95"
          >
            <EmojiIcon symbol="🎉" size="text-xl" />
            Super, díky!
          </button>
        </div>
      </div>
    );
  }

  // Reward Chest Celebration Modal (takes top priority when opened)
  if (chestRewardPopup) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Odměna z truhly"
        className="absolute inset-0 z-[60] flex items-center justify-center bg-black/80 p-5 backdrop-blur-xs"
      >
        <div className="animate-modal-pop w-full max-w-xs rounded-3xl border-2 border-amber-300/80 bg-gradient-to-b from-[#233275] to-[#101638] p-6 text-center text-white shadow-[0_0_54px_rgba(255,204,0,0.42)]">
          <div className="mx-auto flex h-18 w-18 items-center justify-center rounded-2xl bg-gradient-to-b from-amber-300 to-amber-500 shadow-[inset_0_2px_0_rgba(255,255,255,0.6),0_6px_0_#b45309]">
            <EmojiIcon symbol="🎁" size="text-4xl" />
          </div>
          <h2 className="font-display mt-4 text-2xl font-bold text-amber-300">
            Truhla odměn!
          </h2>
          <p className="mt-1 text-xs text-white/75">
            Skvělá práce za nasbírané hvězdy!
          </p>

          <div className="mt-4 grid grid-cols-2 gap-2 rounded-2xl border border-white/12 bg-black/28 p-3">
            <div className="flex items-center justify-center gap-1.5 rounded-xl bg-white/5 py-1.5">
              <EmojiIcon symbol="🪙" size="text-base" />
              <span className="font-display text-base font-bold tabular-nums text-yellow-300">
                +{chestRewardPopup.coins}
              </span>
            </div>
            <div className="flex items-center justify-center gap-1.5 rounded-xl bg-white/5 py-1.5">
              <EmojiIcon symbol="💡" size="text-base" />
              <span className="font-display text-base font-bold tabular-nums text-amber-300">
                +{chestRewardPopup.hints}
              </span>
            </div>
            <div className="flex items-center justify-center gap-1.5 rounded-xl bg-white/5 py-1.5">
              <EmojiIcon symbol="🔀" size="text-base" />
              <span className="font-display text-base font-bold tabular-nums text-sky-300">
                +{chestRewardPopup.shuffles}
              </span>
            </div>
            <div className="flex items-center justify-center gap-1.5 rounded-xl bg-white/5 py-1.5">
              <EmojiIcon symbol="❄️" size="text-base" />
              <span className="font-display text-base font-bold tabular-nums text-cyan-300">
                +{chestRewardPopup.freezes}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseChestPopup}
            className="btn-arcade-shine font-display mt-5 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-amber-400 text-base font-bold text-slate-950 shadow-[inset_0_2px_0_rgba(255,255,255,0.5),0_4px_0_#b45309] transition hover:bg-amber-300 active:translate-y-0.5 active:scale-95"
          >
            <EmojiIcon symbol="🎉" size="text-xl" />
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
        className="absolute inset-0 z-50 flex items-end justify-center bg-black/72 p-3 backdrop-blur-xs"
      >
        <div className="animate-modal-pop w-full rounded-3xl border border-white/22 bg-gradient-to-b from-[#1e2c66] to-[#0f1636] p-5 text-white shadow-2xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <EmojiIcon symbol="🎨" size="text-2xl" />
              <div>
                <h2 className="font-display text-lg font-bold">Změnit téma dlaždic</h2>
                <p className="text-xs text-white/65">Rozehraná partie zůstane zachována.</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onCloseThemeSheet}
              aria-label="Zavřít výběr tématu"
              className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/15 bg-white/10 transition hover:bg-white/20 active:scale-95"
            >
              <EmojiIcon symbol="✖️" size="text-base" />
            </button>
          </div>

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
                  className={`relative flex min-h-[104px] flex-col items-center justify-center gap-1.5 rounded-2xl border-2 p-2.5 transition active:scale-95 ${
                    isCurrent
                      ? 'border-amber-300 bg-white/20 shadow-[0_0_18px_rgba(255,204,0,0.34)]'
                      : 'border-white/15 bg-black/25 hover:bg-white/12'
                  }`}
                >
                  {isCurrent && (
                    <span
                      aria-hidden="true"
                      className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center"
                    >
                      <EmojiIcon symbol="✅" size="text-sm" />
                    </span>
                  )}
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
        className="absolute inset-0 z-50 flex items-center justify-center bg-black/78 p-5 backdrop-blur-xs"
      >
        <div className="animate-modal-pop w-full max-w-xs rounded-3xl border border-white/22 bg-gradient-to-b from-[#1e2c66] to-[#0f1636] p-6 text-center text-white shadow-2xl">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/18 bg-white/10 shadow-inner">
            <EmojiIcon symbol="⏸️" size="text-3xl" />
          </div>
          <h2 className="font-display mt-2.5 text-2xl font-bold">Pauza</h2>
          <p className="mt-1 text-xs text-white/75">
            Level {level} · Skóre{' '}
            <span className="tabular-nums font-bold text-amber-300">
              {score.toLocaleString('cs-CZ')}
            </span>
          </p>
          <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-emerald-300/90">
            <EmojiIcon symbol="🍪" size="text-xs" />
            Hra je automaticky uložena v tomto zařízení.
          </p>

          <div className="mt-5 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onResume}
              className="btn-arcade-shine font-display flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl text-base font-bold text-slate-950 transition active:translate-y-0.5 active:scale-95"
              style={{
                backgroundColor: activeTheme.accentHex,
                boxShadow: `inset 0 2px 0 rgba(255,255,255,0.5), 0 4px 0 ${activeTheme.accentDarkHex}`,
              }}
            >
              <EmojiIcon symbol="▶️" size="text-lg" />
              Pokračovat
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onRestartLevel}
                className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-2xl border border-white/18 bg-white/10 px-2 text-xs font-semibold text-white transition hover:bg-white/18 active:scale-95 whitespace-nowrap"
              >
                <EmojiIcon symbol="🔄" size="text-base" />
                Restart
              </button>

              <button
                type="button"
                onClick={onOpenSettings}
                className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-2xl border border-white/18 bg-white/10 px-2 text-xs font-semibold text-white transition hover:bg-white/18 active:scale-95 whitespace-nowrap"
              >
                <EmojiIcon symbol="⚙️" size="text-base" />
                Nastavení
              </button>
            </div>

            <button
              type="button"
              onClick={onOpenMap}
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border border-white/18 bg-white/10 text-sm font-semibold text-white transition hover:bg-white/18 active:scale-95"
            >
              <EmojiIcon symbol="🗺️" size="text-lg" />
              Svět 100 levelů
            </button>

            <button
              type="button"
              onClick={onGoHome}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl text-sm font-semibold text-white/75 transition hover:bg-white/10 active:scale-95"
            >
              <EmojiIcon symbol="🏠" size="text-base" />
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
    const starsIntoChest = canClaimChest
      ? STARS_PER_CHEST
      : Math.max(0, totalStars - claimedChests * STARS_PER_CHEST);
    const chestPct = Math.min(100, Math.round((starsIntoChest / STARS_PER_CHEST) * 100));
    const hasNextLevel = snapshot.level < TOTAL_LEVELS;

    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Level dokončen"
        className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 p-5 backdrop-blur-xs"
      >
        <div className="animate-modal-pop w-full max-w-xs rounded-3xl border-2 border-amber-300/70 bg-gradient-to-b from-[#233275] to-[#101638] p-6 text-center text-white shadow-[0_24px_60px_rgba(0,0,0,0.68)]">
          {/* 3-Star Rating Row with staggered pop */}
          <div
            className="flex items-center justify-center gap-3 pt-1"
            aria-label={`Získáno ${snapshot.starsEarned} ze 3 hvězd`}
          >
            {[1, 2, 3].map((s, idx) => {
              const earned = s <= snapshot.starsEarned;
              return (
                <span
                  key={s}
                  className={`${s === 2 ? '-mt-4' : ''} ${earned ? 'animate-star-pop' : ''}`}
                  style={earned ? { animationDelay: `${idx * 140}ms` } : undefined}
                >
                  <EmojiIcon
                    symbol="⭐"
                    size={s === 2 ? 'text-5xl' : 'text-4xl'}
                    dimmed={!earned}
                  />
                </span>
              );
            })}
          </div>

          <h2 className="font-display mt-2 text-2xl font-bold">
            Level {snapshot.level} splněn!
          </h2>

          {/* Coins earned readout */}
          <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-xl border border-yellow-300/35 bg-yellow-400/20 px-3 py-1 text-sm font-bold text-yellow-200 tabular-nums">
            <EmojiIcon symbol="🪙" size="text-base" />
            +{snapshot.coinsEarned} mincí
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2 rounded-2xl border border-white/12 bg-black/28 p-3">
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

          {/* Chest progress or Claim CTA */}
          {canClaimChest ? (
            <button
              type="button"
              onClick={onClaimChest}
              className="btn-arcade-shine mt-3 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border-2 border-amber-300 bg-amber-400/28 text-sm font-bold text-amber-100 shadow-[0_0_20px_rgba(255,214,10,0.34)] transition hover:bg-amber-400/38 active:scale-95"
            >
              <EmojiIcon symbol="🎁" size="text-lg" />
              Otevřít Truhlu odměn!
            </button>
          ) : (
            <div className="mt-3 rounded-xl border border-white/10 bg-black/24 px-3 py-2 text-left">
              <div className="flex items-center justify-between text-[11px] font-semibold">
                <span className="inline-flex items-center gap-1.5 text-white/80">
                  <EmojiIcon symbol="🎁" size="text-sm" />
                  Truhla odměn
                </span>
                <span className="inline-flex items-center gap-0.5 tabular-nums text-amber-300">
                  {starsIntoChest}/{STARS_PER_CHEST}
                  <EmojiIcon symbol="⭐" size="text-[11px]" />
                </span>
              </div>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/12">
                <div
                  className="h-full rounded-full bg-amber-400 transition-all duration-300"
                  style={{ width: `${chestPct}%` }}
                />
              </div>
            </div>
          )}

          <div className="mt-4 flex flex-col gap-2">
            {hasNextLevel ? (
              <button
                type="button"
                data-start="true"
                onClick={onNextLevel}
                className="btn-arcade-shine font-display flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl text-base font-bold text-slate-950 transition active:translate-y-0.5 active:scale-95"
                style={{
                  backgroundColor: activeTheme.accentHex,
                  boxShadow: `inset 0 2px 0 rgba(255,255,255,0.5), 0 4px 0 ${activeTheme.accentDarkHex}`,
                }}
              >
                Další level ({snapshot.level + 1})
                <EmojiIcon symbol="➡️" size="text-lg" />
              </button>
            ) : (
              <button
                type="button"
                data-start="true"
                onClick={onOpenMap}
                className="btn-arcade-shine font-display flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl text-base font-bold text-slate-950 transition active:scale-95"
                style={{
                  backgroundColor: activeTheme.accentHex,
                  boxShadow: `inset 0 2px 0 rgba(255,255,255,0.5), 0 4px 0 ${activeTheme.accentDarkHex}`,
                }}
              >
                <EmojiIcon symbol="🏆" size="text-xl" />
                Všech 100 levelů hotovo!
              </button>
            )}

            <button
              type="button"
              onClick={onOpenMap}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl text-sm font-semibold text-white/75 hover:bg-white/10"
            >
              <EmojiIcon symbol="🗺️" size="text-base" />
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
        className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 p-5 backdrop-blur-xs"
      >
        <div className="animate-modal-pop w-full max-w-xs rounded-3xl border-2 border-rose-400/55 bg-gradient-to-b from-[#2b1a4a] to-[#111533] p-6 text-center text-white shadow-2xl">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-rose-400/35 bg-rose-500/20 shadow-inner">
            <EmojiIcon symbol="⏰" size="text-4xl" />
          </div>
          <h2 className="font-display mt-3 text-2xl font-bold">Čas vypršel!</h2>
          <p className="mt-1 text-xs text-white/70">
            Zkus to znovu — každé spojení přidá +2s!
          </p>

          <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl border border-white/12 bg-black/28 p-3">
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
              className="btn-arcade-shine font-display flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl text-base font-bold text-slate-950 transition active:translate-y-0.5 active:scale-95"
              style={{
                backgroundColor: activeTheme.accentHex,
                boxShadow: `inset 0 2px 0 rgba(255,255,255,0.5), 0 4px 0 ${activeTheme.accentDarkHex}`,
              }}
            >
              <EmojiIcon symbol="🔄" size="text-lg" />
              Zkusit level {snapshot.level} znovu
            </button>

            <button
              type="button"
              onClick={onGoHome}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl text-sm font-semibold text-white/75 hover:bg-white/10"
            >
              <EmojiIcon symbol="🏠" size="text-base" />
              Hlavní menu
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};
