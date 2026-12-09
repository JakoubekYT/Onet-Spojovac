import React from 'react';
import { STARS_PER_CHEST, TOTAL_LEVELS } from '../game/engine';
import type { SavedActiveRun } from '../game/storage';
import { THEMES, THEME_LIST } from '../game/themes';
import type { ThemeId } from '../game/types';
import { TileArtwork } from './art/TileArtwork';
import { EmojiIcon } from './EmojiIcon';
import { PWAInstallButton } from './PWAInstallButton';

export interface AuthUserSummary {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
}

interface TitleScreenProps {
  selectedTheme: ThemeId;
  highestLevel: number;
  totalStars: number;
  coins: number;
  claimedChests: number;
  dailyStreak: number;
  canClaimDaily: boolean;
  savedRun: SavedActiveRun | null;
  muted: boolean;
  user: AuthUserSummary | null;
  authLoading: boolean;
  cloudSyncing: boolean;
  onSelectTheme: (theme: ThemeId) => void;
  onStart: () => void;
  onResumeSavedRun: () => void;
  onOpenMap: () => void;
  onOpenSettings: () => void;
  onClaimChest: () => void;
  onClaimDaily: () => void;
  onToggleMute: () => void;
  onGoogleSignIn: () => void;
}

const GoogleGIcon: React.FC<{ className?: string }> = ({ className = 'h-4 w-4 shrink-0' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.55-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.45 1.14-4.06 1.14-3.12 0-5.77-2.11-6.71-4.95H1.29v3.1A12 12 0 0 0 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.29 14.28A7.2 7.2 0 0 1 4.91 12c0-.79.14-1.56.38-2.28v-3.1H1.29A12 12 0 0 0 0 12c0 1.94.46 3.77 1.29 5.38l4-3.1Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.62l4 3.1c.94-2.84 3.59-4.95 6.71-4.95Z"
    />
  </svg>
);

export const TitleScreen: React.FC<TitleScreenProps> = ({
  selectedTheme,
  highestLevel,
  totalStars,
  coins,
  claimedChests,
  dailyStreak,
  canClaimDaily,
  savedRun,
  muted,
  user,
  authLoading,
  cloudSyncing,
  onSelectTheme,
  onStart,
  onResumeSavedRun,
  onOpenMap,
  onOpenSettings,
  onClaimChest,
  onClaimDaily,
  onToggleMute,
  onGoogleSignIn,
}) => {
  const activeTheme = THEMES[selectedTheme];
  const [p0, p1] = activeTheme.previewIndices;
  const nextChestTarget = (claimedChests + 1) * STARS_PER_CHEST;
  const canClaimChest = totalStars >= nextChestTarget;
  const starsIntoChest = canClaimChest
    ? STARS_PER_CHEST
    : Math.max(0, totalStars - claimedChests * STARS_PER_CHEST);
  const chestPct = Math.min(100, Math.round((starsIntoChest / STARS_PER_CHEST) * 100));

  return (
    <div className="relative z-10 flex h-full w-full flex-col justify-between overflow-hidden px-4 safe-top safe-bottom text-white">
      {/* Top Glass Resource Bar + Audio & Settings */}
      <div className="relative z-10 flex items-center justify-between pt-1.5 gap-2">
        <div className="flex items-center gap-1.5 text-xs font-bold tabular-nums min-w-0">
          <span
            className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-black/28 px-2 py-1 text-amber-200 shadow-inner"
            title="Získané hvězdy"
          >
            <EmojiIcon symbol="⭐" size="text-sm" />
            {totalStars}
          </span>
          <span
            className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-black/28 px-2 py-1 text-yellow-200 shadow-inner"
            title="Mince"
          >
            <EmojiIcon symbol="🪙" size="text-sm" />
            {coins.toLocaleString('cs-CZ')}
          </span>
          {dailyStreak >= 2 && (
            <span
              className="inline-flex items-center gap-0.5 rounded-xl border border-orange-400/35 bg-orange-500/20 px-2 py-1 text-orange-200"
              title="Denní série"
            >
              <EmojiIcon symbol="🔥" size="text-xs" />
              {dailyStreak}d
            </span>
          )}
          <span className="hidden xs:inline-flex text-[11px] text-white/60 font-semibold pl-0.5">
            {highestLevel}/{TOTAL_LEVELS}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {user && (
            <button
              type="button"
              onClick={onOpenSettings}
              aria-label={`Google účet ${user.displayName || user.email || ''}`}
              className="flex h-11 items-center gap-1.5 rounded-2xl border border-emerald-300/45 bg-emerald-500/20 pl-1.5 pr-2.5 text-xs font-bold text-emerald-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_3px_0_rgba(0,0,0,0.28)] transition hover:bg-emerald-500/30 active:translate-y-0.5 active:scale-95"
            >
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="h-7 w-7 rounded-xl object-cover border border-white/30"
                />
              ) : (
                <GoogleGIcon className="h-4 w-4" />
              )}
              <span className="max-w-[68px] truncate">
                {cloudSyncing ? 'Ukládám…' : (user.displayName?.split(' ')[0] || 'Účet')}
              </span>
            </button>
          )}

          <button
            type="button"
            onPointerDown={(e) => {
              if (e.button !== 0 && e.pointerType === 'mouse') return;
              onToggleMute();
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onToggleMute();
              }
            }}
            aria-label={muted ? 'Zapnout zvuk' : 'Vypnout zvuk'}
            className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/20 bg-white/12 shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_3px_0_rgba(0,0,0,0.3)] transition hover:bg-white/22 active:translate-y-0.5 active:scale-95"
          >
            <EmojiIcon symbol={muted ? '🔇' : '🔊'} size="text-xl" />
          </button>

          <button
            type="button"
            onPointerDown={(e) => {
              if (e.button !== 0 && e.pointerType === 'mouse') return;
              onOpenSettings();
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onOpenSettings();
              }
            }}
            aria-label="Nastavení a uložený postup"
            className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/20 bg-white/12 shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_3px_0_rgba(0,0,0,0.3)] transition hover:bg-white/22 active:translate-y-0.5 active:scale-95"
          >
            <EmojiIcon symbol="⚙️" size="text-xl" />
          </button>
        </div>
      </div>

      {/* Hero Centerpiece */}
      <div className="relative z-10 flex flex-col items-center justify-center gap-2.5 my-auto py-1">
        {/* Live tactile glossy ivory tiles with glowing electric 2-bend connector */}
        <div className="relative flex items-center justify-center gap-3.5 pt-2.5 pb-0.5">
          <svg
            viewBox="0 0 220 44"
            className="pointer-events-none absolute -top-3.5 left-1/2 h-11 w-56 -translate-x-1/2"
            aria-hidden="true"
          >
            <path
              d="M 32 38 L 32 10 L 188 10 L 188 38"
              fill="none"
              stroke={activeTheme.beamOuter}
              strokeWidth="8"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.78"
            />
            <path
              d="M 32 38 L 32 10 L 188 10 L 188 38"
              fill="none"
              stroke={activeTheme.beamCore}
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="32" cy="10" r="4.5" fill="#FFFFFF" stroke={activeTheme.beamOuter} strokeWidth="2" />
            <circle cx="188" cy="10" r="4.5" fill="#FFFFFF" stroke={activeTheme.beamOuter} strokeWidth="2" />
          </svg>

          {[p0, p1, p0].map((tileIdx, i) => {
            const spec = activeTheme.tiles[tileIdx];
            const isCenter = i === 1;
            return (
              <div
                key={`${selectedTheme}-${i}-${tileIdx}`}
                className={`relative flex items-center justify-center rounded-2xl p-1 shadow-xl transition-transform duration-200 ${
                  isCenter
                    ? 'z-10 h-22 w-22 animate-hero-bob-alt'
                    : 'h-19 w-19 animate-hero-bob'
                }`}
                style={{
                  background: `linear-gradient(180deg, #FFFFFF 0%, ${spec.bg} 55%, #FCECC2 100%)`,
                  border: '2px solid #2A2E45',
                  boxShadow:
                    'inset 0 2px 0 #FFFFFF, 0 5px 0 #D6BC88, 0 14px 28px rgba(0,0,0,0.48)',
                }}
              >
                <TileArtwork theme={selectedTheme} typeIndex={tileIdx} />
              </div>
            );
          })}
        </div>

        {/* Bespoke Saturated Arcade SVG Title Lockup */}
        <div className="flex flex-col items-center text-center">
          <svg
            viewBox="0 0 340 78"
            className="h-14 w-[264px] sm:w-[296px] drop-shadow-[0_6px_14px_rgba(0,0,0,0.55)]"
            role="img"
            aria-label="Onet Páry"
          >
            <defs>
              <linearGradient id="titleGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="58%" stopColor="#FFF0A8" />
                <stop offset="100%" stopColor="#FFB703" />
              </linearGradient>
            </defs>
            <text
              x="170"
              y="55"
              textAnchor="middle"
              className="font-display"
              fontSize="52"
              fontWeight="700"
              letterSpacing="1"
              fill="url(#titleGrad)"
              stroke="#141838"
              strokeWidth="11"
              strokeLinejoin="round"
              style={{ paintOrder: 'stroke fill' }}
            >
              ONET PÁRY
            </text>
          </svg>
          <p className="-mt-1 text-xs font-semibold text-white/80">
            100 levelů · 18 rozložení desky · 8 gravitací
          </p>
        </div>

        {/* Integrated Daily Gift & Reward Chest Strip */}
        <div className="w-full max-w-sm space-y-1.5">
          {canClaimDaily && (
            <button
              type="button"
              onClick={onClaimDaily}
              className="btn-arcade-shine flex min-h-[46px] w-full items-center justify-between rounded-2xl border-2 border-emerald-300/85 bg-gradient-to-r from-emerald-500/30 via-teal-400/24 to-emerald-500/30 px-3.5 py-2 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_0_22px_rgba(52,211,153,0.32)] transition hover:brightness-110 active:scale-95"
            >
              <span className="flex items-center gap-2 text-sm font-bold text-emerald-100">
                <EmojiIcon symbol="📅" size="text-xl" />
                Denní dárek · Den {((dailyStreak - 1) % 7) + 1}
              </span>
              <span className="font-display rounded-xl bg-emerald-300 px-3 py-1 text-xs font-bold text-slate-950 shadow">
                Vybrat
              </span>
            </button>
          )}

          {canClaimChest ? (
            <button
              type="button"
              onClick={onClaimChest}
              className="btn-arcade-shine flex min-h-[46px] w-full items-center justify-between rounded-2xl border-2 border-amber-300 bg-gradient-to-r from-amber-400/32 via-yellow-400/24 to-amber-400/32 px-3.5 py-2 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_0_24px_rgba(255,214,10,0.38)] transition hover:brightness-110 active:scale-95"
            >
              <span className="flex items-center gap-2 text-sm font-bold text-amber-100">
                <EmojiIcon symbol="🎁" size="text-xl" />
                Truhla odměn připravena!
              </span>
              <span className="font-display rounded-xl bg-amber-300 px-3 py-1 text-xs font-bold text-slate-950 shadow">
                Otevřít
              </span>
            </button>
          ) : (
            <div className="flex items-center gap-2.5 rounded-2xl border border-white/15 bg-black/26 px-3.5 py-2 shadow-inner">
              <EmojiIcon symbol="🎁" size="text-lg" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between text-[11px] font-semibold">
                  <span className="text-white/85">Truhla odměn #{claimedChests + 1}</span>
                  <span className="inline-flex items-center gap-1 tabular-nums text-amber-300">
                    {starsIntoChest}/{STARS_PER_CHEST}
                    <EmojiIcon symbol="⭐" size="text-[11px]" />
                  </span>
                </div>
                <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-white/12 p-[1px]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-300 transition-all duration-300"
                    style={{ width: `${chestPct}%` }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 3 Saturated Theme Selector Cards */}
        <div className="w-full max-w-sm space-y-1.5">
          <div className="text-center text-xs font-semibold tracking-wide text-white/75">
            Vyber téma dlaždic
          </div>
          <div
            role="radiogroup"
            aria-label="Výběr tématu hry"
            className="grid grid-cols-3 gap-2.5"
          >
            {THEME_LIST.map((theme) => {
              const isSelected = theme.id === selectedTheme;
              const previewIdx = theme.previewIndices[0];
              const previewSpec = theme.tiles[previewIdx];

              return (
                <button
                  key={theme.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onPointerDown={(e) => {
                    if (e.button !== 0 && e.pointerType === 'mouse') return;
                    onSelectTheme(theme.id);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectTheme(theme.id);
                    }
                  }}
                  className={`relative group flex min-h-[92px] flex-col items-center justify-center gap-1.5 rounded-2xl border-2 px-2 py-2 transition-all duration-150 active:scale-95 ${
                    isSelected
                      ? 'border-amber-300 bg-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_0_20px_rgba(255,204,0,0.36)]'
                      : 'border-white/15 bg-black/26 hover:bg-white/12'
                  }`}
                >
                  {isSelected && (
                    <span
                      aria-hidden="true"
                      className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center"
                    >
                      <EmojiIcon symbol="✅" size="text-sm" />
                    </span>
                  )}
                  <div
                    className="h-12 w-12 rounded-xl p-1 shadow-md transition-transform duration-150 group-hover:scale-105"
                    style={{
                      background: `linear-gradient(180deg, #FFFFFF 0%, ${previewSpec.bg} 55%, #FCECC2 100%)`,
                      border: '1.5px solid #2A2E45',
                      boxShadow: 'inset 0 1.5px 0 #FFFFFF, 0 3px 0 #D6BC88',
                    }}
                  >
                    <TileArtwork theme={theme.id} typeIndex={previewIdx} />
                  </div>
                  <span className="font-display text-sm font-bold leading-tight text-white whitespace-nowrap">
                    {theme.shortName}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Primary Play / Resume CTAs + 100-Level Map CTA + PWA Install */}
        <div className="flex w-full max-w-sm flex-col items-center gap-2 pt-0.5">
          {savedRun ? (
            <>
              <button
                type="button"
                data-start="true"
                onPointerDown={(e) => {
                  if (e.button !== 0 && e.pointerType === 'mouse') return;
                  onResumeSavedRun();
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onResumeSavedRun();
                  }
                }}
                className="btn-arcade-shine font-display flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl px-5 text-lg font-bold text-slate-950 shadow-xl transition-transform duration-150 hover:brightness-105 active:translate-y-0.5 active:scale-[0.98]"
                style={{
                  backgroundColor: activeTheme.accentHex,
                  boxShadow: `inset 0 2px 0 rgba(255,255,255,0.55), 0 5px 0 ${activeTheme.accentDarkHex}, 0 12px 24px rgba(0,0,0,0.45)`,
                }}
              >
                <EmojiIcon symbol="▶️" size="text-xl" />
                Pokračovat · Level {savedRun.level} ({Math.ceil(savedRun.timeRemaining)}s)
              </button>

              <div className="grid w-full grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onStart}
                  className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-2xl border border-white/22 bg-white/12 px-3 text-xs font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_3px_0_rgba(0,0,0,0.28)] transition hover:bg-white/20 active:translate-y-0.5 active:scale-95 whitespace-nowrap"
                >
                  <EmojiIcon symbol="🔄" size="text-base" />
                  Nový Level {highestLevel}
                </button>
                <button
                  type="button"
                  onClick={onOpenMap}
                  className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-2xl border border-white/22 bg-white/12 px-3 text-xs font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_3px_0_rgba(0,0,0,0.28)] transition hover:bg-white/20 active:translate-y-0.5 active:scale-95 whitespace-nowrap"
                >
                  <EmojiIcon symbol="🗺️" size="text-base" />
                  Mapa (1–100)
                </button>
              </div>
            </>
          ) : (
            <>
              <button
                type="button"
                data-start="true"
                onPointerDown={(e) => {
                  if (e.button !== 0 && e.pointerType === 'mouse') return;
                  onStart();
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onStart();
                  }
                }}
                className="btn-arcade-shine font-display flex min-h-[54px] w-full items-center justify-center gap-2.5 rounded-2xl px-6 text-xl font-bold text-slate-950 shadow-xl transition-transform duration-150 hover:brightness-105 active:translate-y-0.5 active:scale-[0.98]"
                style={{
                  backgroundColor: activeTheme.accentHex,
                  boxShadow: `inset 0 2px 0 rgba(255,255,255,0.55), 0 5px 0 ${activeTheme.accentDarkHex}, 0 12px 24px rgba(0,0,0,0.45)`,
                }}
              >
                <EmojiIcon symbol="▶️" size="text-2xl" />
                Hrát · Level {highestLevel}
              </button>

              <button
                type="button"
                onClick={onOpenMap}
                className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border border-white/22 bg-white/12 px-4 text-sm font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_3px_0_rgba(0,0,0,0.28)] transition hover:bg-white/20 active:translate-y-0.5 active:scale-95"
              >
                <EmojiIcon symbol="🗺️" size="text-lg" />
                Svět 100 levelů a odměny
              </button>
            </>
          )}

          {!user && (
            <button
              type="button"
              data-testid="google-signin-btn"
              disabled={authLoading}
              onClick={onGoogleSignIn}
              className="flex min-h-[44px] w-full items-center justify-center gap-2.5 rounded-2xl border border-white/80 bg-white px-4 text-sm font-bold text-slate-900 shadow-[0_3px_0_#cbd5e1,0_8px_18px_rgba(0,0,0,0.3)] transition hover:bg-slate-50 active:translate-y-0.5 active:scale-95 disabled:opacity-65"
            >
              <GoogleGIcon className="h-4.5 w-4.5 shrink-0" />
              <span>{authLoading ? 'Přihlašování…' : 'Přihlásit se přes Google'}</span>
            </button>
          )}

          <PWAInstallButton />
        </div>
      </div>

      {/* Single flat control-hint line */}
      <div className="relative z-10 pb-1 text-center text-[11px] font-medium text-white/60">
        Klepni na 2 stejné dlaždice · Max 2 ohyby · Automatické ukládání
      </div>
    </div>
  );
};
