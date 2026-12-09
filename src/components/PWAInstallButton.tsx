import React, { useState } from 'react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';
import { EmojiIcon } from './EmojiIcon';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold text-white/95 shadow-sm transition hover:bg-white/18 active:scale-95 whitespace-nowrap"
      >
        <EmojiIcon symbol="📲" size="text-base" />
        Přidat na plochu
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold text-white/95 shadow-sm transition hover:bg-white/18 active:scale-95 whitespace-nowrap"
        >
          <EmojiIcon symbol="📲" size="text-base" />
          Přidat na plochu (iOS)
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Přidat na plochu v Safari"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
          >
            <div className="animate-modal-pop w-full max-w-xs rounded-3xl border border-white/20 bg-gradient-to-b from-[#1d2b64] to-[#0f1638] p-5 text-white shadow-2xl">
              <div className="flex items-center gap-2">
                <EmojiIcon symbol="📱" size="text-2xl" />
                <h3 className="font-display text-lg font-bold">Přidat na plochu iPhonu</h3>
              </div>
              <ol className="mt-3 space-y-2 text-sm text-white/85 list-decimal list-inside">
                <li>Klepni na tlačítko <strong>Sdílet</strong> v dolní liště Safari.</li>
                <li>Vyber <strong>Přidat na plochu</strong> a potvrď.</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="font-display mt-5 min-h-[46px] w-full rounded-2xl bg-amber-400 py-2.5 text-sm font-bold text-slate-950 shadow-[0_4px_0_#b45309] transition hover:bg-amber-300 active:translate-y-0.5 active:scale-95"
              >
                Rozumím
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="pointer-events-none fixed top-2 left-1/2 z-50 flex -translate-x-1/2 items-center gap-1.5 rounded-2xl border border-amber-300/45 bg-amber-950/95 px-3.5 py-1.5 text-xs font-bold text-amber-100 shadow-xl"
    >
      <EmojiIcon symbol="📡" size="text-sm" />
      Offline režim
    </div>
  );
};
