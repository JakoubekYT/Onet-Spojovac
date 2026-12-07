import React, { useState } from 'react';
import { Download, Share, WifiOff } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white/90 transition hover:bg-white/15 active:scale-95 whitespace-nowrap"
      >
        <Download className="h-4 w-4 shrink-0" />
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
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white/90 transition hover:bg-white/15 active:scale-95 whitespace-nowrap"
        >
          <Share className="h-4 w-4 shrink-0" />
          Přidat na plochu (iOS)
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Přidat na plochu v Safari"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          >
            <div className="w-full max-w-xs rounded-2xl border border-white/15 bg-slate-900 p-5 text-white shadow-2xl">
              <h3 className="font-display text-lg font-bold">Přidat na plochu iPhonu</h3>
              <ol className="mt-3 space-y-2 text-sm text-slate-300 list-decimal list-inside">
                <li>Klepni na tlačítko <strong>Sdílet</strong> v dolní liště Safari.</li>
                <li>Vyber <strong>Přidat na plochu</strong> a potvrď.</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 min-h-[44px] w-full rounded-xl bg-amber-500 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-amber-400 active:scale-95"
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
      className="pointer-events-none fixed top-2 left-1/2 z-50 flex -translate-x-1/2 items-center gap-1.5 rounded-xl border border-amber-300/40 bg-amber-950/95 px-3 py-1 text-xs font-semibold text-amber-100 shadow-lg"
    >
      <WifiOff className="h-3.5 w-3.5 text-amber-300" />
      Offline režim
    </div>
  );
};
