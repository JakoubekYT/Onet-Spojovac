import React, { useState } from 'react';
import { TOTAL_LEVELS } from '../game/engine';
import { EmojiIcon } from './EmojiIcon';

import type { AuthUserSummary } from './TitleScreen';

interface SettingsModalProps {
  open: boolean;
  muted: boolean;
  sfxVolume: number;
  hapticsEnabled: boolean;
  highestLevel: number;
  totalStars: number;
  coins: number;
  bestScore: number;
  totalMatches: number;
  dailyStreak: number;
  user: AuthUserSummary | null;
  authLoading: boolean;
  cloudSyncing: boolean;
  onToggleMute: () => void;
  onChangeVolume: (vol: number) => void;
  onPreviewSound: () => void;
  onToggleHaptics: () => void;
  onGoogleSignIn: () => void;
  onGoogleSignOut: () => void;
  onResetProgress: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  muted,
  sfxVolume,
  hapticsEnabled,
  highestLevel,
  totalStars,
  coins,
  bestScore,
  totalMatches,
  dailyStreak,
  user,
  authLoading,
  cloudSyncing,
  onToggleMute,
  onChangeVolume,
  onPreviewSound,
  onToggleHaptics,
  onGoogleSignIn,
  onGoogleSignOut,
  onResetProgress,
  onClose,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Nastavení a uložený postup"
      className="absolute inset-0 z-[55] flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
    >
      <div className="animate-modal-pop max-h-[90dvh] w-full max-w-sm overflow-y-auto rounded-3xl border-2 border-white/20 bg-gradient-to-b from-[#1f2e6e] via-[#152052] to-[#0e1538] p-5 text-white shadow-[0_24px_64px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(255,255,255,0.22)]">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/15 bg-white/10 shadow-inner">
              <EmojiIcon symbol="⚙️" size="text-2xl" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold tracking-tight">Nastavení</h2>
              <p className="text-xs text-white/65">Zvuk, vibrace a paměť zařízení</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setConfirmReset(false);
              onClose();
            }}
            aria-label="Zavřít nastavení"
            className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/15 bg-white/10 transition hover:bg-white/20 active:scale-95"
          >
            <EmojiIcon symbol="✖️" size="text-base" />
          </button>
        </div>

        {/* Google Account & Cloud Sync Card */}
        <div className="mt-4 rounded-2xl border border-sky-300/30 bg-sky-500/12 p-3.5 shadow-inner">
          {user ? (
            <div className="flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="h-10 w-10 shrink-0 rounded-xl border border-white/30 object-cover"
                  />
                ) : (
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 text-base font-bold">
                    {(user.displayName || user.email || 'G')[0].toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="truncate text-sm font-bold text-white">
                    {user.displayName || 'Google hráč'}
                  </div>
                  <div className="truncate text-[11px] text-emerald-300 font-semibold">
                    {cloudSyncing ? 'Synchronizuji do cloudu…' : 'Cloud záloha aktivní'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={onGoogleSignOut}
                className="flex min-h-[38px] shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10 px-3 text-xs font-bold text-white transition hover:bg-white/20 active:scale-95"
              >
                Odhlásit
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-sky-200">
                  Google účet a cloudová záloha
                </span>
                <EmojiIcon symbol="🚀" size="text-base" />
              </div>
              <p className="text-[11px] leading-relaxed text-white/75">
                Přihlas se přes Google a tvé levely, hvězdy i mince se automaticky uloží na všechna zařízení.
              </p>
              <button
                type="button"
                disabled={authLoading}
                onClick={onGoogleSignIn}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-white px-3 text-xs font-bold text-slate-900 shadow-[0_3px_0_#cbd5e1] transition hover:bg-slate-50 active:translate-y-0.5 active:scale-95 disabled:opacity-65"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
                  <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.55-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64Z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.45 1.14-4.06 1.14-3.12 0-5.77-2.11-6.71-4.95H1.29v3.1A12 12 0 0 0 12 24Z" />
                  <path fill="#FBBC05" d="M5.29 14.28A7.2 7.2 0 0 1 4.91 12c0-.79.14-1.56.38-2.28v-3.1H1.29A12 12 0 0 0 0 12c0 1.94.46 3.77 1.29 5.38l4-3.1Z" />
                  <path fill="#EA4335" d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.62l4 3.1c.94-2.84 3.59-4.95 6.71-4.95Z" />
                </svg>
                <span>{authLoading ? 'Přihlašování…' : 'Přihlásit se přes Google'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Audio & Haptics Controls */}
        <div className="mt-3 space-y-3 rounded-2xl border border-white/12 bg-black/28 p-3.5 shadow-inner">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400/18">
                <EmojiIcon symbol={muted ? '🔇' : '🔊'} size="text-xl" />
              </div>
              <div>
                <div className="text-sm font-bold leading-tight">Zvukové efekty</div>
                <div className="text-[11px] text-white/65 tabular-nums">
                  {muted ? 'Vypnuto' : `Hlasitost ${Math.round(sfxVolume * 100)} %`}
                </div>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={!muted}
              aria-label="Přepnout zvukové efekty"
              onClick={onToggleMute}
              className={`relative h-7 w-12 rounded-full transition-colors ${
                !muted ? 'bg-emerald-500 shadow-[inset_0_2px_4px_rgba(0,0,0,0.25)]' : 'bg-white/20'
              }`}
            >
              <span
                className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                  !muted ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center gap-2.5 px-1">
            <EmojiIcon symbol="🔈" size="text-sm" />
            <input
              type="range"
              aria-label="Hlasitost zvukových efektů"
              min={10}
              max={100}
              step={5}
              disabled={muted}
              value={Math.round(sfxVolume * 100)}
              onChange={(e) => onChangeVolume(Number(e.target.value) / 100)}
              onPointerUp={onPreviewSound}
              onKeyUp={onPreviewSound}
              className="h-2 w-full cursor-pointer accent-amber-400 disabled:opacity-40"
            />
            <EmojiIcon symbol="🔊" size="text-sm" />
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-white/10 pt-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-400/18">
                <EmojiIcon symbol="📳" size="text-xl" />
              </div>
              <div>
                <div className="text-sm font-bold leading-tight">Vibrace (haptika)</div>
                <div className="text-[11px] text-white/65">
                  {hapticsEnabled ? 'Jemná odezva na dotek' : 'Vypnuto'}
                </div>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={hapticsEnabled}
              aria-label="Přepnout vibrace"
              onClick={onToggleHaptics}
              className={`relative h-7 w-12 rounded-full transition-colors ${
                hapticsEnabled ? 'bg-emerald-500 shadow-[inset_0_2px_4px_rgba(0,0,0,0.25)]' : 'bg-white/20'
              }`}
            >
              <span
                className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                  hapticsEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Device Local Persistence & Cookies Card */}
        <div className="mt-3 rounded-2xl border border-emerald-400/30 bg-emerald-500/12 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-300">
              <EmojiIcon symbol="🍪" size="text-base" />
              <span>Postup uložen v tomto zařízení</span>
            </div>
            <EmojiIcon symbol="✅" size="text-base" />
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-white/75">
            Levely, hvězdy, mince i rozehraná hra se automaticky ukládají do cookies a paměti prohlížeče.
          </p>

          <div className="mt-3 grid grid-cols-4 gap-1.5 text-center">
            <div className="rounded-xl border border-white/8 bg-black/28 px-1.5 py-2">
              <div className="text-[10px] text-white/60">🎯 Level</div>
              <div className="font-display text-sm font-bold tabular-nums text-white">
                {highestLevel}/{TOTAL_LEVELS}
              </div>
            </div>
            <div className="rounded-xl border border-white/8 bg-black/28 px-1.5 py-2">
              <div className="text-[10px] text-amber-200/85">⭐ Hvězdy</div>
              <div className="font-display text-sm font-bold tabular-nums text-amber-300">
                {totalStars}
              </div>
            </div>
            <div className="rounded-xl border border-white/8 bg-black/28 px-1.5 py-2">
              <div className="text-[10px] text-yellow-200/85">🪙 Mince</div>
              <div className="font-display text-sm font-bold tabular-nums text-yellow-300">
                {coins}
              </div>
            </div>
            <div className="rounded-xl border border-white/8 bg-black/28 px-1.5 py-2">
              <div className="text-[10px] text-orange-200/85">🔥 Série</div>
              <div className="font-display text-sm font-bold tabular-nums text-orange-300">
                {dailyStreak}d
              </div>
            </div>
          </div>

          <div className="mt-2.5 flex items-center justify-between text-[11px] font-semibold text-white/65 tabular-nums px-0.5">
            <span className="inline-flex items-center gap-1">
              <EmojiIcon symbol="🏆" size="text-xs" />
              Rekord: {bestScore.toLocaleString('cs-CZ')}
            </span>
            <span className="inline-flex items-center gap-1">
              <EmojiIcon symbol="✨" size="text-xs" />
              Párů: {totalMatches.toLocaleString('cs-CZ')}
            </span>
          </div>
        </div>

        {/* Safe 2-step Reset Progress */}
        <div className="mt-3">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border border-rose-400/30 bg-rose-500/12 text-xs font-bold text-rose-200 transition hover:bg-rose-500/22 active:scale-95"
            >
              <EmojiIcon symbol="🗑️" size="text-base" />
              Vymazat uložený postup na tomto zařízení
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-2xl bg-rose-600 text-xs font-bold text-white shadow-[0_3px_0_#9f1239] transition hover:bg-rose-500 active:translate-y-0.5 active:scale-95"
              >
                <EmojiIcon symbol="⚠️" size="text-sm" />
                Ano, smazat vše
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="flex min-h-[44px] flex-1 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-xs font-bold text-white transition hover:bg-white/20 active:scale-95"
              >
                Zrušit
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
