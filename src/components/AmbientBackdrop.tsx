import React from 'react';
import type { ThemeId } from '../game/types';

interface AmbientBackdropProps {
  theme: ThemeId;
  feverActive?: boolean;
  frozen?: boolean;
}

const THEME_ORBS: Record<ThemeId, [string, string, string]> = {
  animals: ['#6366F1', '#FF9F1C', '#38BDF8'],
  minions: ['#FFE01B', '#3B82F6', '#38BDF8'],
  capybara: ['#2DD4BF', '#FF9F1C', '#38BDF8'],
};

const STARS = [
  { top: '8%', left: '14%', size: 4, delay: '0s', dur: '3.2s' },
  { top: '16%', left: '82%', size: 5, delay: '0.9s', dur: '2.8s' },
  { top: '28%', left: '9%', size: 3.5, delay: '1.6s', dur: '3.6s' },
  { top: '34%', left: '90%', size: 4, delay: '0.4s', dur: '3.0s' },
  { top: '58%', left: '6%', size: 3.5, delay: '2.1s', dur: '3.8s' },
  { top: '66%', left: '93%', size: 4.5, delay: '1.1s', dur: '2.9s' },
  { top: '82%', left: '16%', size: 4, delay: '0.6s', dur: '3.4s' },
  { top: '88%', left: '84%', size: 3.5, delay: '1.8s', dur: '3.1s' },
];

/**
 * Lightweight GPU-only living atmosphere inside the portrait arcade cabinet:
 * floating theme-matched radial bokeh orbs, twinkling stardust, golden Combo Fever glow,
 * and icy Time Freeze frost aura.
 */
export const AmbientBackdrop: React.FC<AmbientBackdropProps> = React.memo(
  ({ theme, feverActive = false, frozen = false }) => {
    const [c1, c2, c3] = THEME_ORBS[theme];

    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        {/* Soft breathing theme bokeh orbs */}
        <div
          className="animate-orb-float absolute -top-20 -left-16 h-64 w-64 rounded-full blur-3xl transition-colors duration-500"
          style={{ backgroundColor: frozen ? '#38BDF8' : c1, opacity: feverActive ? 0.36 : 0.24 }}
        />
        <div
          className="animate-orb-float-alt absolute top-1/3 -right-20 h-60 w-60 rounded-full blur-3xl transition-colors duration-500"
          style={{ backgroundColor: feverActive ? '#FFE01B' : c2, opacity: feverActive ? 0.34 : 0.2 }}
        />
        <div
          className="animate-orb-float absolute -bottom-24 left-1/4 h-64 w-64 rounded-full blur-3xl transition-colors duration-500"
          style={{ backgroundColor: frozen ? '#0EA5E9' : c3, opacity: 0.22 }}
        />

        {/* Twinkling micro stardust */}
        {STARS.map((st, idx) => (
          <span
            key={idx}
            className="animate-star-twinkle absolute rounded-full bg-white"
            style={{
              top: st.top,
              left: st.left,
              width: st.size,
              height: st.size,
              boxShadow: feverActive
                ? '0 0 10px 2px rgba(255, 224, 27, 0.85)'
                : frozen
                  ? '0 0 10px 2px rgba(125, 211, 252, 0.9)'
                  : '0 0 8px 1px rgba(255, 255, 255, 0.65)',
              animationDelay: st.delay,
              animationDuration: st.dur,
            }}
          />
        ))}

        {/* Golden Combo Fever edge vignette */}
        {feverActive && !frozen && (
          <div
            className="absolute inset-0 transition-opacity duration-300"
            style={{
              boxShadow: 'inset 0 0 58px rgba(255, 208, 0, 0.34)',
            }}
          />
        )}

        {/* Icy Time Freeze crystalline rim */}
        {frozen && (
          <div
            className="animate-frost-pulse absolute inset-0"
            style={{
              boxShadow:
                'inset 0 0 64px rgba(56, 189, 248, 0.48), inset 0 0 18px rgba(224, 242, 254, 0.42)',
            }}
          />
        )}
      </div>
    );
  }
);

AmbientBackdrop.displayName = 'AmbientBackdrop';
