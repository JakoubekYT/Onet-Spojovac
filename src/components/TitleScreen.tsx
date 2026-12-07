import React from 'react';
import { Coins, Gift, Map as MapIcon, Play, Star, Volume2, VolumeX } from 'lucide-react';
import { STARS_PER_CHEST, TOTAL_LEVELS } from '../game/engine';
import { THEMES, THEME_LIST } from '../game/themes';
import type { ThemeId } from '../game/types';
import { TileArtwork } from './art/TileArtwork';
import { PWAInstallButton } from './PWAInstallButton';

interface TitleScreenProps {
  selectedTheme: ThemeId;
  highestLevel: number;
  totalStars: number;
  coins: number;
  claimedChests: number;
  muted: boolean;
  onSelectTheme: (theme: ThemeId) => void;
  onStart: () => void;
  onOpenMap: () => void;
  onClaimChest: () => void;
  onToggleMute: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  selectedTheme,
  highestLevel,
  totalStars,
  coins,
  claimedChests,
  muted,
  onSelectTheme,
  onStart,
  onOpenMap,
  onClaimChest,
  onToggleMute,
}) => {
  const activeTheme = THEMES[selectedTheme];
  const [p0, p1] = activeTheme.previewIndices;
  const nextChestTarget = (claimedChests + 1) * STARS_PER_CHEST;
  const canClaimChest = totalStars >= nextChestTarget;

  return (
    <div className="relative flex h-full w-full flex-col justify-between px-4 safe-top safe-bottom text-white">
      {/* Top Stats & Audio Row */}
      <div className="flex items-center justify-between pt-1 gap-2">
        <div className="flex items-center gap-3 text-xs font-bold tabular-nums">
          <span className="inline-flex items-center gap-1 text-amber-300">
            <Star className="h-4 w-4 fill-amber-300" />
            {totalStars}
          </span>
          <span className="inline-flex items-center gap-1 text-yellow-300">
            <Coins className="h-4 w-4" />
            {coins.toLocaleString('cs-CZ')}
          </span>
          <span className="text-white/55 font-semibold">
            Lvl {highestLevel}/{TOTAL_LEVELS}
          </span>
        </div>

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
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white transition hover:bg-white/20 active:scale-95"
        >
          {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
        </button>
      </div>

      {/* Hero Centerpiece */}
      <div className="flex flex-col items-center justify-center gap-3.5 my-auto py-1">
        {/* Live tactile glossy ivory tiles with glowing electric 2-bend connector */}
        <div className="relative flex items-center justify-center gap-3.5 pt-2 pb-0.5">
          <svg
            viewBox="0 0 220 44"
            className="pointer-events-none absolute -top-4 left-1/2 h-11 w-56 -translate-x-1/2"
            aria-hidden="true"
          >
            <path
              d="M 32 38 L 32 10 L 188 10 L 188 38"
              fill="none"
              stroke={activeTheme.beamOuter}
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.85"
            />
            <path
              d="M 32 38 L 32 10 L 188 10 L 188 38"
              fill="none"
              stroke={activeTheme.beamCore}
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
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
                  boxShadow: 'inset 0 2px 0 #FFFFFF, 0 5px 0 #D6BC88, 0 14px 28px rgba(0,0,0,0.48)',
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
            viewBox="0 0 340 80"
            className="h-16 w-[275px] sm:w-[305px] drop-shadow-[0_6px_14px_rgba(0,0,0,0.55)]"
            role="img"
            aria-label="Onet Páry"
          >
            <defs>
              <linearGradient id="titleGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="65%" stopColor="#FFF0A8" />
                <stop offset="100%" stopColor="#FFB703" />
              </linearGradient>
            </defs>
            <text
              x="170"
              y="56"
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
          <p className="-mt-1 text-xs sm:text-sm font-semibold text-white/80">
            100 levelů · 24 dlaždic v každém módu · 8 gravitací
          </p>
        </div>

        {/* Reward Chest Ready Banner (only when ready to claim!) */}
        {canClaimChest && (
          <button
            type="button"
            onClick={onClaimChest}
            className="flex min-h-[46px] w-full max-w-sm items-center justify-between rounded-2xl border-2 border-amber-300 bg-amber-400/20 px-4 py-2 text-left shadow-[0_0_20px_rgba(255,214,10,0.3)] transition hover:bg-amber-400/30 active:scale-95"
          >
            <span className="flex items-center gap-2.5 text-sm font-bold text-amber-200">
              <Gift className="h-5 w-5 text-amber-300 shrink-0" />
              Truhla odměn připravena!
            </span>
            <span className="font-display rounded-lg bg-amber-400 px-2.5 py-1 text-xs font-bold text-slate-950">
              Otevřít
            </span>
          </button>
        )}

        {/* 3 Saturated Theme Selector Cards */}
        <div className="w-full max-w-sm space-y-1.5">
          <div className="text-center text-xs font-semibold tracking-wide text-white/70">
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
                  className={`group flex min-h-[96px] flex-col items-center justify-center gap-1.5 rounded-2xl border-2 px-2 py-2 transition-all duration-150 active:scale-95 ${
                    isSelected
                      ? 'border-amber-300 bg-white/18 shadow-[0_0_16px_rgba(255,204,0,0.28)]'
                      : 'border-white/15 bg-black/25 hover:bg-white/10'
                  }`}
                >
                  <div
                    className="h-13 w-13 rounded-xl p-1 shadow-md transition-transform duration-150 group-hover:scale-105"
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

        {/* Primary Play CTA + 100-Level Map CTA + PWA Install */}
        <div className="flex w-full max-w-sm flex-col items-center gap-2 pt-1">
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
            className="font-display flex min-h-[54px] w-full items-center justify-center gap-2.5 rounded-2xl px-6 text-xl font-bold text-slate-950 shadow-xl transition-transform duration-150 hover:brightness-105 active:translate-y-0.5 active:scale-[0.98]"
            style={{
              backgroundColor: activeTheme.accentHex,
              boxShadow: `inset 0 2px 0 rgba(255,255,255,0.45), 0 5px 0 ${activeTheme.accentDarkHex}, 0 12px 24px rgba(0,0,0,0.4)`,
            }}
          >
            <Play className="h-6 w-6 fill-slate-950" />
            Hrát · Level {highestLevel}
          </button>

          <button
            type="button"
            onClick={onOpenMap}
            className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-4 text-sm font-bold text-white transition hover:bg-white/18 active:scale-95"
          >
            <MapIcon className="h-4 w-4 text-amber-300" />
            Mapa levelů (1–100) a odměny
          </button>

          <PWAInstallButton />
        </div>
      </div>

      {/* Single flat control-hint line */}
      <div className="pb-1 text-center text-[11px] font-medium text-white/55">
        Klepni na 2 stejné dlaždice · Max 2 ohyby · Esc Pauza
      </div>
    </div>
  );
};
