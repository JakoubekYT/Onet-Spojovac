import React from 'react';

interface ArtProps {
  index: number;
}

/**
 * Color-coded jewel-tone radial backdrop aura behind each Minion so all 24
 * genuine yellow Minions are 100% instantly distinguishable in fast Onet gameplay!
 */
const TileAura: React.FC<{ id: string; c1: string; c2: string; ring: string }> = ({
  id,
  c1,
  c2,
  ring,
}) => (
  <>
    <defs>
      <radialGradient id={`aura-${id}`} cx="0.5" cy="0.42" r="0.58">
        <stop offset="0%" stopColor={c1} />
        <stop offset="100%" stopColor={c2} />
      </radialGradient>
    </defs>
    <rect
      x="2"
      y="2"
      width="60"
      height="60"
      rx="13"
      fill={`url(#aura-${id})`}
      stroke={ring}
      strokeWidth="1.6"
    />
    {/* Soft glossy top crescent reflection */}
    <ellipse cx="32" cy="11" rx="22" ry="6.5" fill="#FFFFFF" opacity="0.22" />
  </>
);

const MinionDefs: React.FC<{
  id: string;
  purple?: boolean;
  overallsTop?: string;
  overallsBottom?: string;
}> = ({ id, purple = false, overallsTop = '#2563EB', overallsBottom = '#1E3A8A' }) => (
  <defs>
    <linearGradient id={`mbody-${id}`} x1="0.12" y1="0.06" x2="0.9" y2="0.94">
      {purple ? (
        <>
          <stop offset="0%" stopColor="#E9B8FF" />
          <stop offset="45%" stopColor="#A855F7" />
          <stop offset="100%" stopColor="#581C87" />
        </>
      ) : (
        <>
          <stop offset="0%" stopColor="#FFF78A" />
          <stop offset="38%" stopColor="#FFDC14" />
          <stop offset="78%" stopColor="#F5A300" />
          <stop offset="100%" stopColor="#C97300" />
        </>
      )}
    </linearGradient>
    <linearGradient id={`mdenim-${id}`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor={overallsTop} />
      <stop offset="100%" stopColor={overallsBottom} />
    </linearGradient>
    <linearGradient id={`mmetal-${id}`} x1="0.15" y1="0.1" x2="0.88" y2="0.9">
      <stop offset="0%" stopColor="#FFFFFF" />
      <stop offset="32%" stopColor="#CBD5E1" />
      <stop offset="68%" stopColor="#64748B" />
      <stop offset="100%" stopColor="#E2E8F0" />
    </linearGradient>
    <radialGradient id={`miris-${id}`} cx="0.38" cy="0.35" r="0.62">
      <stop offset="0%" stopColor="#D97706" />
      <stop offset="70%" stopColor="#78350F" />
      <stop offset="100%" stopColor="#3B1502" />
    </radialGradient>
  </defs>
);

const MinionBody: React.FC<{
  id: string;
  purple?: boolean;
  overallsTop?: string;
  overallsBottom?: string;
  hideOveralls?: boolean;
  yShift?: number;
  children?: React.ReactNode;
}> = ({
  id,
  purple = false,
  overallsTop,
  overallsBottom,
  hideOveralls = false,
  yShift = 0,
  children,
}) => (
  <g transform={`translate(0, ${yShift})`}>
    <MinionDefs id={id} purple={purple} overallsTop={overallsTop} overallsBottom={overallsBottom} />
    {/* Soft grounded shadow */}
    <ellipse cx="32" cy="58.5" rx="16.5" ry="3" fill="#090D1F" opacity="0.32" />
    {/* Iconic tall cylindrical pill-shaped Minion body */}
    <rect
      x="14.5"
      y="10.5"
      width="35"
      height="46.5"
      rx="17.5"
      fill={`url(#mbody-${id})`}
      stroke={purple ? '#2E064F' : '#5E2C00'}
      strokeWidth="2.6"
    />
    {/* 3D cylindrical specular highlight */}
    <ellipse
      cx="22.5"
      cy="18.5"
      rx="5.5"
      ry="2.6"
      transform="rotate(-24 22.5 18.5)"
      fill="#FFFFFF"
      opacity="0.58"
    />
    {/* Subtle warm rim bounce on right edge */}
    <path
      d="M46.5,20 C48,28 48,37 46.5,42"
      fill="none"
      stroke="#FFF7B0"
      strokeWidth="1.6"
      strokeLinecap="round"
      opacity="0.45"
    />
    {/* Cute rosy cheeks */}
    <ellipse cx="19" cy="36" rx="2.8" ry="1.6" fill="#FF5C8A" opacity="0.45" />
    <ellipse cx="45" cy="36" rx="2.8" ry="1.6" fill="#FF5C8A" opacity="0.45" />

    {!hideOveralls && (
      <>
        <path
          d="M15.6,43.5 L48.4,43.5 L48.4,46.8 Q48.4,56 32,56 Q15.6,56 15.6,46.8 Z"
          fill={`url(#mdenim-${id})`}
          stroke="#0D1E4F"
          strokeWidth="2.3"
        />
        <line
          x1="18.2"
          y1="40"
          x2="23"
          y2="45.2"
          stroke={`url(#mdenim-${id})`}
          strokeWidth="4"
          strokeLinecap="round"
        />
        <line
          x1="45.8"
          y1="40"
          x2="41"
          y2="45.2"
          stroke={`url(#mdenim-${id})`}
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle cx="23" cy="45.2" r="1.7" fill="#0F172A" stroke="#FDE047" strokeWidth="0.9" />
        <circle cx="41" cy="45.2" r="1.7" fill="#0F172A" stroke="#FDE047" strokeWidth="0.9" />
        <rect
          x="26.5"
          y="46.6"
          width="11"
          height="7"
          rx="2.8"
          fill="#172E73"
          stroke="#091338"
          strokeWidth="1.4"
        />
        <circle cx="32" cy="50.1" r="1.7" fill="#93C5FD" />
      </>
    )}
    {children}
  </g>
);

const OneGoggle: React.FC<{ id: string; dx?: number; dy?: number; y?: number }> = ({
  id,
  dx = 0,
  dy = 0,
  y = 26.5,
}) => (
  <>
    <rect x="12.5" y={y - 3.3} width="39" height="6.6" rx="2.6" fill="#111827" stroke="#020617" strokeWidth="1.1" />
    <circle cx="32" cy={y} r="11.2" fill={`url(#mmetal-${id})`} stroke="#1E293B" strokeWidth="2.3" />
    <circle cx="32" cy={y} r="8" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1" />
    <circle cx={32 + dx} cy={y + dy} r="4.5" fill={`url(#miris-${id})`} />
    <circle cx={32 + dx} cy={y + dy} r="2.3" fill="#0B0F1A" />
    <circle cx={30.3 + dx} cy={y - 1.9 + dy} r="1.8" fill="#FFFFFF" />
    <circle cx={34.1 + dx} cy={y + 1.8 + dy} r="0.85" fill="#FFFFFF" opacity="0.85" />
    {/* Subtle glass lens shine */}
    <ellipse cx="28" cy={y - 4.2} rx="3" ry="1.3" transform={`rotate(-30 28 ${y - 4.2})`} fill="#FFFFFF" opacity="0.55" />
  </>
);

const TwoGoggles: React.FC<{
  id: string;
  lx?: number;
  ly?: number;
  rx?: number;
  ry?: number;
  y?: number;
}> = ({ id, lx = 0, ly = 0, rx = 0, ry = 0, y = 26.5 }) => (
  <>
    <rect x="12.5" y={y - 3} width="39" height="6" rx="2.4" fill="#111827" stroke="#020617" strokeWidth="1.1" />
    <circle cx="24.2" cy={y} r="8.4" fill={`url(#mmetal-${id})`} stroke="#1E293B" strokeWidth="2.1" />
    <circle cx="39.8" cy={y} r="8.4" fill={`url(#mmetal-${id})`} stroke="#1E293B" strokeWidth="2.1" />
    <circle cx="24.2" cy={y} r="5.8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="0.9" />
    <circle cx="39.8" cy={y} r="5.8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="0.9" />
    <circle cx={24.2 + lx} cy={y + ly} r="3.2" fill={`url(#miris-${id})`} />
    <circle cx={39.8 + rx} cy={y + ry} r="3.2" fill={`url(#miris-${id})`} />
    <circle cx={24.2 + lx} cy={y + ly} r="1.65" fill="#0B0F1A" />
    <circle cx={39.8 + rx} cy={y + ry} r="1.65" fill="#0B0F1A" />
    <circle cx={22.9 + lx} cy={y - 1.5 + ly} r="1.3" fill="#FFFFFF" />
    <circle cx={38.5 + rx} cy={y - 1.5 + ry} r="1.3" fill="#FFFFFF" />
  </>
);

/**
 * 24 genuine, unmistakable, glossy 3D-shaded Minions — each paired with a distinct
 * color-coded jewel backdrop aura & oversized signature costume/prop for instant visual clarity.
 */
export const MinionsArt: React.FC<ArtProps> = ({ index }) => {
  const id = `mn${index}`;
  switch (index) {
    case 0: // Jednooký (Classic Stuart on vivid sky-blue aura)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <TileAura id={id} c1="#38BDF8" c2="#1D4ED8" ring="#1E3A8A" />
          <path d="M26,12 Q24,4 18,7 M32,11 L32,3 M38,12 Q40,4 46,7" stroke="#0F172A" strokeWidth="2.8" strokeLinecap="round" fill="none" />
          <MinionBody id={id} />
          <OneGoggle id={id} />
          <path d="M23,39 Q32,45 41,39" fill="none" stroke="#1E1B18" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );

    case 1: // Dvouoký s motýlkem a vrtulkou (Mint-emerald aura + red bowtie + propeller cap)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <TileAura id={id} c1="#34D399" c2="#047857" ring="#064E3B" />
          <MinionBody id={id} yShift={2} />
          {/* Colorful propeller beanie */}
          <path d="M18,17 Q32,7 46,17 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2.2" />
          <path d="M25,17 Q32,8 39,17 Z" fill="#3B82F6" />
          <ellipse cx="32" cy="7.5" rx="11" ry="2.4" fill="#FACC15" stroke="#854D0E" strokeWidth="1.7" />
          <circle cx="32" cy="7.5" r="2.2" fill="#EF4444" />
          <TwoGoggles id={id} y={28.5} />
          <path d="M24,39 Q32,45 40,39 Z" fill="#FFFFFF" stroke="#1E1B18" strokeWidth="2" />
          {/* Big bright red bowtie */}
          <polygon points="22,42 32,46.5 22,51" fill="#EF4444" stroke="#7F1D1D" strokeWidth="1.8" strokeLinejoin="round" />
          <polygon points="42,42 32,46.5 42,51" fill="#EF4444" stroke="#7F1D1D" strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="32" cy="46.5" r="2.6" fill="#FCA5A5" stroke="#7F1D1D" strokeWidth="1.6" />
        </svg>
      );

    case 2: // Banán (Vibrant turquoise-teal aura so giant golden banana pops!)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <TileAura id={id} c1="#22D3EE" c2="#0E7490" ring="#164E63" />
          <MinionBody id={id} />
          <TwoGoggles id={id} lx={1.8} rx={1.8} />
          <ellipse cx="31" cy="39.5" rx="5.2" ry="4" fill="#DC2626" stroke="#1E1B18" strokeWidth="2" />
          <ellipse cx="31" cy="41.2" rx="3" ry="1.6" fill="#FB7185" />
          {/* Giant glossy curved banana */}
          <path d="M39,52 Q61,39 57,9 Q63,27 61,44 Q58,57 41,55 Z" fill="#FFF033" stroke="#854D0E" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M46,47 Q56,34 56,17" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
          <circle cx="57" cy="9" r="2.6" fill="#5C3000" />
        </svg>
      );

    case 3: // Král (Royal crimson-ruby aura + giant crown + velvet cape)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <TileAura id={id} c1="#F43F5E" c2="#9F1239" ring="#881337" />
          <path d="M7,58 L15,31 L49,31 L57,58 Z" fill="#DC2626" stroke="#FFFFFF" strokeWidth="2.4" strokeLinejoin="round" />
          <MinionBody id={id} yShift={2} />
          <polygon points="15,16 18,3 26,11 32,2 38,11 46,3 49,16" fill="#FDE047" stroke="#854D0E" strokeWidth="2.4" strokeLinejoin="round" />
          <circle cx="32" cy="11" r="2.8" fill="#EF4444" stroke="#7F1D1D" strokeWidth="1.2" />
          <circle cx="22" cy="12" r="2" fill="#38BDF8" />
          <circle cx="42" cy="12" r="2" fill="#38BDF8" />
          <TwoGoggles id={id} y={28.5} />
          <path d="M25,40 Q32,45 39,40" fill="none" stroke="#1E1B18" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 4: // Pirát (Deep navy ocean aura + huge black skull captain hat + eyepatch)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <TileAura id={id} c1="#475569" c2="#0F172A" ring="#020617" />
          <MinionBody id={id} yShift={3} overallsTop="#334155" overallsBottom="#0F172A" />
          {/* Giant pirate tricorne hat with skull */}
          <path d="M6,20 Q32,12 58,20 Q52,4 32,3 Q12,4 6,20 Z" fill="#1E293B" stroke="#FACC15" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="32" cy="11.5" r="3.4" fill="#FFFFFF" />
          <circle cx="30.8" cy="11.2" r="0.9" fill="#0F172A" />
          <circle cx="33.2" cy="11.2" r="0.9" fill="#0F172A" />
          <TwoGoggles id={id} y={29.5} />
          {/* Black pirate eyepatch */}
          <circle cx="24.2" cy="29.5" r="7.2" fill="#0F172A" stroke="#475569" strokeWidth="1.5" />
          <line x1="14" y1="24" x2="49" y2="30" stroke="#0F172A" strokeWidth="2.8" />
          <path d="M24,42 Q32,39 40,43.5" fill="none" stroke="#1E1B18" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );

    case 5: // Hasič (Blazing fire-orange aura + giant red fire helmet)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <TileAura id={id} c1="#FB923C" c2="#C2410C" ring="#7C2D12" />
          <MinionBody id={id} yShift={3} overallsTop="#EF4444" overallsBottom="#991B1B" />
          <path d="M5,23 Q32,0 59,23 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="25" y="9.5" width="14" height="9" rx="2.5" fill="#FACC15" stroke="#854D0E" strokeWidth="2" />
          <OneGoggle id={id} y={30} />
          <path d="M24,42.5 Q32,47.5 40,42.5" fill="none" stroke="#1E1B18" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );

    case 6: // Doktor (Crisp clinical teal-mint aura + head mirror + surgical mask)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <TileAura id={id} c1="#2DD4BF" c2="#0F766E" ring="#134E4A" />
          <MinionBody id={id} overallsTop="#F8FAFC" overallsBottom="#CBD5E1" />
          <rect x="14.5" y="15" width="35" height="4" fill="#1E293B" />
          <circle cx="32" cy="14" r="7.2" fill="#E0F2FE" stroke="#0369A1" strokeWidth="2.4" />
          <circle cx="32" cy="14" r="2.2" fill="#0369A1" />
          <TwoGoggles id={id} y={27} />
          <rect x="18" y="34.5" width="28" height="10.5" rx="4" fill="#A7F3D0" stroke="#047857" strokeWidth="2.2" />
          <line x1="14" y1="37" x2="18" y2="38.5" stroke="#047857" strokeWidth="2" />
          <line x1="50" y1="37" x2="46" y2="38.5" stroke="#047857" strokeWidth="2" />
          {/* Red cross emblem on white coat */}
          <rect x="30.5" y="47" width="3" height="7" rx="1" fill="#EF4444" />
          <rect x="28.5" y="49" width="7" height="3" rx="1" fill="#EF4444" />
        </svg>
      );

    case 7: // Kuchař (Warm bakery amber-brown aura + huge puffy white toque + curly mustache)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <TileAura id={id} c1="#FBBF24" c2="#B45309" ring="#78350F" />
          <MinionBody id={id} yShift={4} overallsTop="#F8FAFC" overallsBottom="#CBD5E1" />
          <path d="M13,20 C6,11 15,2 24,5 C28,0 36,0 40,5 C49,2 58,11 51,20 Z" fill="#FFFFFF" stroke="#475569" strokeWidth="2.4" strokeLinejoin="round" />
          <rect x="15" y="16.5" width="34" height="5.5" rx="2" fill="#E2E8F0" stroke="#475569" strokeWidth="2" />
          <TwoGoggles id={id} y={30} />
          <path d="M19,41 Q26,35.5 32,40 Q38,35.5 45,41 Q38,45.5 32,42 Q26,45.5 19,41 Z" fill="#3B1602" />
        </svg>
      );

    case 8: // Superhrdina (Electric royal-indigo aura + crimson mask + cape + lightning)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <TileAura id={id} c1="#818CF8" c2="#3730A3" ring="#1E1B4B" />
          <path d="M5,58 L15,29 L49,29 L59,58 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2.5" strokeLinejoin="round" />
          <MinionBody id={id} overallsTop="#1D4ED8" overallsBottom="#1E3A8A" />
          {/* Bold hero mask */}
          <path d="M13.5,21 L50.5,21 L48.5,32 L36,29.5 L32,33.5 L28,29.5 L15.5,32 Z" fill="#9333EA" stroke="#3B0764" strokeWidth="2.3" strokeLinejoin="round" />
          <circle cx="24.2" cy="26.5" r="4.4" fill="#FFFFFF" />
          <circle cx="39.8" cy="26.5" r="4.4" fill="#FFFFFF" />
          <circle cx="24.2" cy="26.5" r="2" fill="#0F172A" />
          <circle cx="39.8" cy="26.5" r="2" fill="#0F172A" />
          <path d="M24,39.5 Q32,44.5 40,39.5" fill="none" stroke="#1E1B18" strokeWidth="2.5" strokeLinecap="round" />
          <polygon points="33,46 28.5,51 32,51 30.5,55.5 36,49.5 32.5,49.5" fill="#FACC15" />
        </svg>
      );

    case 9: // Havajský (Lush tropical lime-green aura + pink hibiscus + flower lei)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <TileAura id={id} c1="#4ADE80" c2="#15803D" ring="#14532D" />
          <MinionBody id={id} overallsTop="#16A34A" overallsBottom="#14532D" />
          <TwoGoggles id={id} />
          {/* Big bright pink hibiscus */}
          <circle cx="47" cy="12" r="4.8" fill="#EC4899" stroke="#831843" strokeWidth="1.4" />
          <circle cx="52" cy="17" r="4.8" fill="#F472B6" stroke="#831843" strokeWidth="1.4" />
          <circle cx="42" cy="17" r="4.8" fill="#F472B6" stroke="#831843" strokeWidth="1.4" />
          <circle cx="47" cy="15.5" r="2.7" fill="#FDE047" />
          {/* Colorful flower lei */}
          <circle cx="18" cy="43.5" r="4.2" fill="#EC4899" stroke="#831843" strokeWidth="1.3" />
          <circle cx="25" cy="46.2" r="4.2" fill="#FB923C" stroke="#9A3412" strokeWidth="1.3" />
          <circle cx="32" cy="47.2" r="4.2" fill="#FDE047" stroke="#854D0E" strokeWidth="1.3" />
          <circle cx="39" cy="46.2" r="4.2" fill="#38BDF8" stroke="#0369A1" strokeWidth="1.3" />
          <circle cx="46" cy="43.5" r="4.2" fill="#EC4899" stroke="#831843" strokeWidth="1.3" />
          <path d="M25,38 Q32,42.5 39,38" fill="none" stroke="#1E1B18" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );

    case 10: // Detektiv (Rich sepia-chocolate aura + plaid cap + giant magnifying glass)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <TileAura id={id} c1="#D97706" c2="#78350F" ring="#451A03" />
          <MinionBody id={id} yShift={2} overallsTop="#78350F" overallsBottom="#451A03" />
          <path d="M11,19 Q32,3 53,19 Z" fill="#92400E" stroke="#451A03" strokeWidth="2.4" strokeLinejoin="round" />
          <rect x="8" y="17" width="48" height="4.8" rx="2.4" fill="#78350F" stroke="#451A03" strokeWidth="1.8" />
          <OneGoggle id={id} dx={2} y={29} />
          <circle cx="49" cy="41" r="9" fill="#BAE6FD" fillOpacity="0.82" stroke="#0284C7" strokeWidth="3" />
          <line x1="55.5" y1="47.5" x2="60" y2="55" stroke="#451A03" strokeWidth="4.2" strokeLinecap="round" />
          <path d="M23,41.5 L34,40.5" stroke="#1E1B18" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );

    case 11: // DJ Hudebník (Neon electric-cyan aura + huge headphones + shades)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <TileAura id={id} c1="#06B6D4" c2="#155E75" ring="#083344" />
          <MinionBody id={id} overallsTop="#1E293B" overallsBottom="#020617" />
          <path d="M9,29 C9,3 55,3 55,29" fill="none" stroke="#0F172A" strokeWidth="4.6" strokeLinecap="round" />
          <rect x="4" y="21" width="9" height="17" rx="4.5" fill="#22D3EE" stroke="#083344" strokeWidth="2.3" />
          <rect x="51" y="21" width="9" height="17" rx="4.5" fill="#22D3EE" stroke="#083344" strokeWidth="2.3" />
          <TwoGoggles id={id} />
          {/* Cool dark DJ shades overlay */}
          <rect x="16" y="22.5" width="15" height="9" rx="3" fill="#0F172A" stroke="#22D3EE" strokeWidth="1.6" />
          <rect x="33" y="22.5" width="15" height="9" rx="3" fill="#0F172A" stroke="#22D3EE" strokeWidth="1.6" />
          <path d="M24,39 Q32,45 40,39" fill="none" stroke="#1E1B18" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );

    case 12: // Zamilovaný (Hot-pink candy aura + glossy heart eyes + giant heart)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <TileAura id={id} c1="#F472B6" c2="#BE185D" ring="#831843" />
          <MinionBody id={id} overallsTop="#EC4899" overallsBottom="#9D174D" />
          <rect x="12.5" y="23.5" width="39" height="6" rx="2.4" fill="#111827" />
          <path d="M24,33 C16,27.5 16,20 21.5,20 C23.2,20 24,21.8 24,21.8 C24,21.8 24.8,20 26.5,20 C32,20 32,27.5 24,33 Z" fill="#FF1E6E" stroke="#881337" strokeWidth="2" />
          <path d="M40,33 C32,27.5 32,20 37.5,20 C39.2,20 40,21.8 40,21.8 C40,21.8 40.8,20 42.5,20 C48,20 48,27.5 40,33 Z" fill="#FF1E6E" stroke="#881337" strokeWidth="2" />
          <path d="M25,39 Q32,45 39,39" fill="none" stroke="#1E1B18" strokeWidth="2.5" strokeLinecap="round" />
          {/* Giant held pink heart */}
          <path d="M32,59 C20,51 20,42 27.5,42 C30,42 32,44.5 32,44.5 C32,44.5 34,42 36.5,42 C44,42 44,51 32,59 Z" fill="#FF2A85" stroke="#FFFFFF" strokeWidth="2" />
        </svg>
      );

    case 13: // Rozespalý (Dreamy night-blue aura + starry nightcap + sleepy eyes)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <TileAura id={id} c1="#60A5FA" c2="#1E3A8A" ring="#172554" />
          <MinionBody id={id} yShift={2} overallsTop="#38BDF8" overallsBottom="#0284C7" />
          <path d="M14,19 Q28,2 56,14 L46,21 Z" fill="#0EA5E9" stroke="#0C4A6E" strokeWidth="2.3" strokeLinejoin="round" />
          <circle cx="30" cy="13" r="2.2" fill="#FDE047" />
          <circle cx="40" cy="14" r="1.8" fill="#FDE047" />
          <circle cx="56" cy="15" r="4.4" fill="#FFFFFF" stroke="#0C4A6E" strokeWidth="2" />
          <TwoGoggles id={id} y={29} />
          <path d="M16,28 L32,28 L32,24 Q24,20 16,24 Z" fill="#FFDC14" stroke="#5E2C00" strokeWidth="1.4" />
          <path d="M32,28 L48,28 L48,24 Q40,20 32,24 Z" fill="#FFDC14" stroke="#5E2C00" strokeWidth="1.4" />
          <ellipse cx="32" cy="41" rx="3.8" ry="4.4" fill="#1E1B18" />
        </svg>
      );

    case 14: // Zmrzlinář (Sweet peach-coral aura + giant strawberry-mint ice cream cone)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <TileAura id={id} c1="#FDA4AF" c2="#E11D48" ring="#881337" />
          <MinionBody id={id} overallsTop="#F97316" overallsBottom="#C2410C" />
          <TwoGoggles id={id} lx={1.4} rx={1.4} />
          <path d="M23,39 Q32,44.5 40,39" fill="none" stroke="#1E1B18" strokeWidth="2.5" strokeLinecap="round" />
          <polygon points="43,40 59,40 51,59" fill="#F59E0B" stroke="#78350F" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="51" cy="35" r="7.5" fill="#F43F5E" stroke="#881337" strokeWidth="2" />
          <circle cx="51" cy="25.5" r="6" fill="#34D399" stroke="#065F46" strokeWidth="2" />
          <circle cx="51" cy="18.5" r="2.8" fill="#EF4444" />
        </svg>
      );

    case 15: // Sportovec (Bright stadium grass-green aura + red headband + soccer ball)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <TileAura id={id} c1="#A3E635" c2="#4D7C0F" ring="#365314" />
          <MinionBody id={id} overallsTop="#22C55E" overallsBottom="#15803D" />
          <rect x="14.5" y="14.5" width="35" height="6.8" rx="2.5" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2" />
          <line x1="16" y1="17.9" x2="48" y2="17.9" stroke="#FFFFFF" strokeWidth="2" />
          <OneGoggle id={id} />
          <path d="M24,39.5 Q32,44.5 40,39.5" fill="none" stroke="#1E1B18" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="50" cy="49" r="9.5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.4" />
          <polygon points="50,45 53.6,47.6 52.2,51.8 47.8,51.8 46.4,47.6" fill="#0F172A" />
        </svg>
      );

    case 16: // Klaun (Bright sunny rainbow-wig Minion with red nose on violet aura!)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <TileAura id={id} c1="#C084FC" c2="#7E22CE" ring="#581C87" />
          {/* Big colorful clown afro curls */}
          <circle cx="14" cy="19" r="7.5" fill="#EF4444" stroke="#7F1D1D" strokeWidth="1.8" />
          <circle cx="22" cy="11" r="7.5" fill="#F97316" stroke="#9A3412" strokeWidth="1.8" />
          <circle cx="32" cy="9" r="7.5" fill="#FACC15" stroke="#854D0E" strokeWidth="1.8" />
          <circle cx="42" cy="11" r="7.5" fill="#22C55E" stroke="#14532D" strokeWidth="1.8" />
          <circle cx="50" cy="19" r="7.5" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="1.8" />
          <MinionBody id={id} yShift={3} overallsTop="#EC4899" overallsBottom="#BE185D" />
          <TwoGoggles id={id} lx={1.8} ly={-1.5} rx={-1.8} ry={1.5} y={29.5} />
          {/* Big shiny red clown nose */}
          <circle cx="32" cy="36.5" r="4.6" fill="#EF4444" stroke="#7F1D1D" strokeWidth="1.8" />
          <circle cx="30.5" cy="35" r="1.4" fill="#FFFFFF" opacity="0.85" />
          <path d="M23,43 Q32,48 41,43" fill="none" stroke="#1E1B18" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 17: // Fialový zlý (Electric magenta-violet aura + wild fuzzy purple Evil Minion!)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <TileAura id={id} c1="#E879F9" c2="#6B21A8" ring="#3B0764" />
          <path d="M11,19 L4,6 L19,13 L19,2 L29,11 L35,1 L41,11 L51,3 L48,14 L60,8 L53,20 Z" fill="#9333EA" stroke="#2E064F" strokeWidth="2.3" strokeLinejoin="round" />
          <MinionBody id={id} purple overallsTop="#334155" overallsBottom="#0F172A" />
          <TwoGoggles id={id} lx={1.5} rx={-1.5} />
          <path d="M20,39 Q32,45.5 44,39" fill="none" stroke="#1E1B18" strokeWidth="2.6" strokeLinecap="round" />
          <polygon points="22.5,40 25.8,46.2 29,41" fill="#FFFFFF" stroke="#1E1B18" strokeWidth="1.6" />
          <polygon points="35,41 38.2,46.2 41.5,40" fill="#FFFFFF" stroke="#1E1B18" strokeWidth="1.6" />
        </svg>
      );

    case 18: // Ninja (Dramatic crimson-black dojo aura + black ninja hood + red headband!)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <TileAura id={id} c1="#F87171" c2="#7F1D1D" ring="#450A0A" />
          <MinionBody id={id} overallsTop="#1E293B" overallsBottom="#020617" />
          <path d="M14.5,28 C14.5,11 21,10.5 32,10.5 C43,10.5 49.5,11 49.5,28 L49.5,44 L14.5,44 Z" fill="#0F172A" stroke="#020617" strokeWidth="2.2" />
          <rect x="16" y="21" width="32" height="11" rx="5" fill="#FFDC14" stroke="#5E2C00" strokeWidth="1.5" />
          <rect x="13" y="14.5" width="38" height="5.5" rx="2.2" fill="#EF4444" stroke="#7F1D1D" strokeWidth="1.8" />
          <path d="M50,17 L60,11.5 L57,21.5 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="1.6" />
          <TwoGoggles id={id} y={26.5} />
        </svg>
      );

    case 19: // Astronaut (Deep outer-space galaxy aura + stars + round glass helmet!)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <TileAura id={id} c1="#1E3A8A" c2="#090D24" ring="#020617" />
          {/* Little twinkling space stars */}
          <circle cx="11" cy="11" r="1.4" fill="#FDE047" />
          <circle cx="53" cy="12" r="1.8" fill="#FFFFFF" />
          <circle cx="10" cy="48" r="1.2" fill="#38BDF8" />
          <circle cx="54" cy="49" r="1.5" fill="#FDE047" />
          <MinionBody id={id} overallsTop="#F1F5F9" overallsBottom="#94A3B8" />
          <TwoGoggles id={id} />
          <path d="M25,39 Q32,43.5 39,39" fill="none" stroke="#1E1B18" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="32" cy="28" r="23.5" fill="#7DD3FC" fillOpacity="0.22" stroke="#38BDF8" strokeWidth="3" />
          <path d="M15,19 Q22,10 34,10" fill="none" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" opacity="0.88" />
          <rect x="16" y="45" width="32" height="5.2" rx="2.4" fill="#0284C7" stroke="#0C4A6E" strokeWidth="1.8" />
        </svg>
      );

    case 20: // Kovboj (Warm desert sunset gold-orange aura + cowboy hat + red bandana)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <TileAura id={id} c1="#FCD34D" c2="#D97706" ring="#92400E" />
          <MinionBody id={id} yShift={3} overallsTop="#92400E" overallsBottom="#451A03" />
          <path d="M4,20 Q32,26 60,20 Q54,14 45,15 L41,5 Q32,8 23,5 L19,15 Q10,14 4,20 Z" fill="#B45309" stroke="#451A03" strokeWidth="2.4" strokeLinejoin="round" />
          <rect x="19" y="14.5" width="26" height="3.6" fill="#EF4444" />
          <OneGoggle id={id} y={30} />
          <polygon points="16,44 48,44 32,55" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M24,40 Q32,44 40,40" fill="none" stroke="#1E1B18" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );

    case 21: // Santa (Festive emerald-pine Christmas aura + Santa hat + fluffy white beard!)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <TileAura id={id} c1="#10B981" c2="#065F46" ring="#064E3B" />
          <MinionBody id={id} yShift={2} overallsTop="#EF4444" overallsBottom="#B91C1C" />
          <path d="M12,20 Q28,2 56,14 L46,21 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2.4" strokeLinejoin="round" />
          <rect x="11" y="16.5" width="42" height="5.8" rx="3" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.6" />
          <circle cx="56" cy="15.5" r="4.5" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.6" />
          <TwoGoggles id={id} y={29} />
          <path d="M18,39 Q32,56 46,39 Q41,44 32,43 Q23,44 18,39 Z" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
        </svg>
      );

    case 22: // Rocker (Electric concert-magenta aura + tall pink mohawk + star sunglasses!)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <TileAura id={id} c1="#FF4DA6" c2="#831843" ring="#500724" />
          <polygon points="21,15 23,3 29,9 32,1 36,9 42,3 43,15" fill="#EC4899" stroke="#FFFFFF" strokeWidth="2" strokeLinejoin="round" />
          <MinionBody id={id} yShift={2} overallsTop="#1E293B" overallsBottom="#020617" />
          <polygon points="24,19 26.5,24.5 32.2,25 27.7,28.8 29,34.2 24,31 19,34.2 20.3,28.8 15.8,25 21.5,24.5" fill="#FF1E8E" stroke="#FFFFFF" strokeWidth="1.8" strokeLinejoin="round" />
          <polygon points="40,19 42.5,24.5 48.2,25 43.7,28.8 45,34.2 40,31 35,34.2 36.3,28.8 31.8,25 37.5,24.5" fill="#FF1E8E" stroke="#FFFFFF" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M23,41.5 Q32,47.5 41,41" fill="none" stroke="#1E1B18" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );

    case 23: // Kouzelník (Mystic starry violet-indigo aura + tall wizard hat + golden wand!)
    default:
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <TileAura id={id} c1="#6366F1" c2="#312E81" ring="#1E1B4B" />
          <MinionBody id={id} yShift={3} overallsTop="#4F46E5" overallsBottom="#312E81" />
          <polygon points="10,20 32,2 54,20" fill="#4338CA" stroke="#1E1B4B" strokeWidth="2.4" strokeLinejoin="round" />
          <ellipse cx="32" cy="20.5" rx="23" ry="4.2" fill="#6366F1" stroke="#1E1B4B" strokeWidth="2" />
          <circle cx="32" cy="11.5" r="2.6" fill="#FDE047" />
          <circle cx="24" cy="15.5" r="1.8" fill="#FDE047" />
          <circle cx="40" cy="15.5" r="1.8" fill="#FDE047" />
          <OneGoggle id={id} y={30.5} />
          <path d="M24,42.5 Q32,47.5 40,42.5" fill="none" stroke="#1E1B18" strokeWidth="2.5" strokeLinecap="round" />
          {/* Glowing magic wand */}
          <line x1="48" y1="56" x2="55" y2="39" stroke="#92400E" strokeWidth="3" strokeLinecap="round" />
          <circle cx="55.5" cy="37" r="4.5" fill="#FDE047" stroke="#D97706" strokeWidth="1.6" />
        </svg>
      );
  }
};
