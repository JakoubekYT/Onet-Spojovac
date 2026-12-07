import React from 'react';

interface ArtProps {
  index: number;
}

/**
 * Shared rich 3D-shaded gradients for studio-grade glossy Minion illustrations.
 * Unique per-index gradient IDs prevent SVG cross-tile collisions.
 */
const MinionDefs: React.FC<{ id: string; purple?: boolean; overallsTop?: string; overallsBottom?: string }> = ({
  id,
  purple = false,
  overallsTop = '#3B82F6',
  overallsBottom = '#1D4ED8',
}) => (
  <defs>
    <linearGradient id={`body-${id}`} x1="0.15" y1="0.05" x2="0.88" y2="0.95">
      {purple ? (
        <>
          <stop offset="0%" stopColor="#D896FF" />
          <stop offset="48%" stopColor="#A855F7" />
          <stop offset="100%" stopColor="#581C87" />
        </>
      ) : (
        <>
          <stop offset="0%" stopColor="#FFF58A" />
          <stop offset="42%" stopColor="#FFD814" />
          <stop offset="82%" stopColor="#F5A600" />
          <stop offset="100%" stopColor="#CC7700" />
        </>
      )}
    </linearGradient>
    <linearGradient id={`denim-${id}`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor={overallsTop} />
      <stop offset="100%" stopColor={overallsBottom} />
    </linearGradient>
    <linearGradient id={`metal-${id}`} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stopColor="#FFFFFF" />
      <stop offset="35%" stopColor="#CBD5E1" />
      <stop offset="70%" stopColor="#64748B" />
      <stop offset="100%" stopColor="#E2E8F0" />
    </linearGradient>
    <radialGradient id={`iris-${id}`} cx="0.4" cy="0.38" r="0.6">
      <stop offset="0%" stopColor="#C96A1B" />
      <stop offset="75%" stopColor="#6B2B06" />
      <stop offset="100%" stopColor="#3B1502" />
    </radialGradient>
  </defs>
);

const MinionBody: React.FC<{
  id: string;
  purple?: boolean;
  overallsTop?: string;
  overallsBottom?: string;
  children?: React.ReactNode;
}> = ({ id, purple = false, overallsTop, overallsBottom, children }) => (
  <>
    <MinionDefs id={id} purple={purple} overallsTop={overallsTop} overallsBottom={overallsBottom} />
    {/* Soft ground drop shadow */}
    <ellipse cx="32" cy="59.5" rx="18" ry="3.2" fill="#0F172A" opacity="0.22" />
    {/* Chunky full-bleed 3D capsule body */}
    <rect
      x="11"
      y="9"
      width="42"
      height="49"
      rx="21"
      fill={`url(#body-${id})`}
      stroke={purple ? '#3B0764' : '#6B3400'}
      strokeWidth="2.8"
    />
    {/* Crisp top-left 3D specular highlight */}
    <ellipse
      cx="21.5"
      cy="17"
      rx="7.5"
      ry="3.2"
      transform="rotate(-24 21.5 17)"
      fill="#FFFFFF"
      opacity="0.58"
    />
    {/* Rosy cute cheeks */}
    <ellipse cx="16.5" cy="36.5" rx="3.4" ry="2" fill="#FF5C8A" opacity="0.42" />
    <ellipse cx="47.5" cy="36.5" rx="3.4" ry="2" fill="#FF5C8A" opacity="0.42" />
    {/* Detailed denim overalls */}
    <path
      d="M12.2,43 L51.8,43 L51.8,46.5 Q51.8,57 32,57 Q12.2,57 12.2,46.5 Z"
      fill={`url(#denim-${id})`}
      stroke="#0F2357"
      strokeWidth="2.5"
    />
    {/* Overalls straps + brass buttons */}
    <line x1="16" y1="39.5" x2="21.5" y2="45" stroke={`url(#denim-${id})`} strokeWidth="4.6" strokeLinecap="round" />
    <line x1="48" y1="39.5" x2="42.5" y2="45" stroke={`url(#denim-${id})`} strokeWidth="4.6" strokeLinecap="round" />
    <circle cx="21.5" cy="45" r="2" fill="#1E293B" stroke="#FCD34D" strokeWidth="1" />
    <circle cx="42.5" cy="45" r="2" fill="#1E293B" stroke="#FCD34D" strokeWidth="1" />
    {/* Center pocket with stitched rim */}
    <rect x="25.5" y="46.2" width="13" height="8" rx="3.2" fill="#1E3A8A" stroke="#0F172A" strokeWidth="1.6" />
    <circle cx="32" cy="50.2" r="2" fill="#93C5FD" opacity="0.85" />
    {children}
  </>
);

const OneGoggle: React.FC<{ id: string; pupilDx?: number; pupilDy?: number }> = ({
  id,
  pupilDx = 0,
  pupilDy = 0,
}) => (
  <>
    <rect x="9.5" y="22" width="45" height="6.8" rx="2.8" fill="#111827" stroke="#030712" strokeWidth="1.2" />
    <circle cx="32" cy="25.5" r="12" fill={`url(#metal-${id})`} stroke="#1E293B" strokeWidth="2.4" />
    <circle cx="32" cy="25.5" r="8.6" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1" />
    <circle cx={32 + pupilDx} cy={25.5 + pupilDy} r="4.8" fill={`url(#iris-${id})`} />
    <circle cx={32 + pupilDx} cy={25.5 + pupilDy} r="2.5" fill="#0B0F1A" />
    <circle cx={30.1 + pupilDx} cy={23.4 + pupilDy} r="1.9" fill="#FFFFFF" />
    <circle cx={34.2 + pupilDx} cy={27.4 + pupilDy} r="0.9" fill="#FFFFFF" opacity="0.8" />
  </>
);

const TwoGoggles: React.FC<{
  id: string;
  lx?: number;
  ly?: number;
  rx?: number;
  ry?: number;
}> = ({ id, lx = 0, ly = 0, rx = 0, ry = 0 }) => (
  <>
    <rect x="9.5" y="22.2" width="45" height="6.4" rx="2.6" fill="#111827" stroke="#030712" strokeWidth="1.2" />
    <circle cx="23.2" cy="25.5" r="9.2" fill={`url(#metal-${id})`} stroke="#1E293B" strokeWidth="2.3" />
    <circle cx="40.8" cy="25.5" r="9.2" fill={`url(#metal-${id})`} stroke="#1E293B" strokeWidth="2.3" />
    <circle cx="23.2" cy="25.5" r="6.4" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="0.9" />
    <circle cx="40.8" cy="25.5" r="6.4" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="0.9" />
    <circle cx={23.2 + lx} cy={25.5 + ly} r="3.5" fill={`url(#iris-${id})`} />
    <circle cx={40.8 + rx} cy={25.5 + ry} r="3.5" fill={`url(#iris-${id})`} />
    <circle cx={23.2 + lx} cy={25.5 + ly} r="1.8" fill="#0B0F1A" />
    <circle cx={40.8 + rx} cy={25.5 + ry} r="1.8" fill="#0B0F1A" />
    <circle cx={21.8 + lx} cy={23.9 + ly} r="1.4" fill="#FFFFFF" />
    <circle cx={39.4 + rx} cy={23.9 + ry} r="1.4" fill="#FFFFFF" />
    <circle cx={24.8 + lx} cy={27 + ly} r="0.7" fill="#FFFFFF" opacity="0.8" />
    <circle cx={42.4 + rx} cy={27 + ry} r="0.7" fill="#FFFFFF" opacity="0.8" />
  </>
);

/**
 * 24 glossy, 3D-shaded, full-bleed Minion character illustrations.
 */
export const MinionsArt: React.FC<ArtProps> = ({ index }) => {
  const id = `m${index}`;
  switch (index) {
    case 0: // Jednooký
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_1.5px_1.5px_rgba(0,0,0,0.2)]" aria-hidden="true">
          <path d="M26,10 Q25,2 19,5 M32,9 L32,2 M38,10 Q39,2 45,5" stroke="#111827" strokeWidth="2.8" strokeLinecap="round" fill="none" />
          <MinionBody id={id} />
          <OneGoggle id={id} />
          <path d="M22,38.5 Q32,45.5 42,38.5" fill="none" stroke="#1E1B18" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );
    case 1: // Dvouoký
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_1.5px_1.5px_rgba(0,0,0,0.2)]" aria-hidden="true">
          <path d="M18,11 Q25,2 32,8 Q39,2 46,11" stroke="#111827" strokeWidth="3" strokeLinecap="round" fill="none" />
          <MinionBody id={id} />
          <TwoGoggles id={id} />
          <path d="M22,37 Q32,45.5 42,37 Z" fill="#FFFFFF" stroke="#1E1B18" strokeWidth="2.4" strokeLinejoin="round" />
        </svg>
      );
    case 2: // Banán
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_1.5px_1.5px_rgba(0,0,0,0.2)]" aria-hidden="true">
          <MinionBody id={id} />
          <TwoGoggles id={id} lx={1.6} rx={1.6} />
          <ellipse cx="31" cy="39" rx="5.5" ry="4.2" fill="#DC2626" stroke="#1E1B18" strokeWidth="2.2" />
          <ellipse cx="31" cy="40.8" rx="3.4" ry="1.8" fill="#FB7185" />
          {/* Glossy oversized banana */}
          <path d="M41,49 Q59,36 55,11 Q62,27 60,42 Q58,54 43,53 Z" fill="#FFE824" stroke="#854D0E" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M47,45 Q55,34 55,19" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.65" />
          <circle cx="55" cy="11" r="2.6" fill="#5C3000" />
        </svg>
      );
    case 3: // Král
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_1.5px_1.5px_rgba(0,0,0,0.2)]" aria-hidden="true">
          {/* Royal crimson velvet cape */}
          <path d="M4,58 L13,30 L51,30 L60,58 Z" fill="#E11D48" stroke="#6B0018" strokeWidth="2.6" strokeLinejoin="round" />
          <MinionBody id={id} />
          {/* Jeweled golden crown */}
          <polygon points="16,14 19,2 27,10 32,1 37,10 45,2 48,14" fill="#FACC15" stroke="#78350F" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="32" cy="9.5" r="2.8" fill="#EF4444" stroke="#7F1D1D" strokeWidth="1.2" />
          <circle cx="22.5" cy="10.5" r="2" fill="#38BDF8" />
          <circle cx="41.5" cy="10.5" r="2" fill="#38BDF8" />
          <TwoGoggles id={id} />
          <path d="M24,38.5 Q32,44.5 40,38.5" fill="none" stroke="#1E1B18" strokeWidth="2.7" strokeLinecap="round" />
        </svg>
      );
    case 4: // Pirát
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_1.5px_1.5px_rgba(0,0,0,0.2)]" aria-hidden="true">
          <MinionBody id={id} overallsTop="#334155" overallsBottom="#0F172A" />
          {/* Pirate bandana & skull hat */}
          <path d="M10,20 Q32,3 54,20 L54,14 Q32,0 10,14 Z" fill="#E11D48" stroke="#6B0018" strokeWidth="2.4" strokeLinejoin="round" />
          <circle cx="55" cy="18" r="4.5" fill="#E11D48" stroke="#6B0018" strokeWidth="2.2" />
          <TwoGoggles id={id} />
          {/* Eye patch */}
          <circle cx="23.2" cy="25.5" r="8" fill="#0F172A" stroke="#334155" strokeWidth="1.6" />
          <line x1="11" y1="20" x2="52" y2="27" stroke="#0F172A" strokeWidth="3" />
          <path d="M23,39 Q32,35.5 41,40.5" fill="none" stroke="#1E1B18" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );
    case 5: // Hasič
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_1.5px_1.5px_rgba(0,0,0,0.2)]" aria-hidden="true">
          <MinionBody id={id} overallsTop="#EF4444" overallsBottom="#991B1B" />
          {/* Firefighter helmet */}
          <path d="M5,20 Q32,-2 59,20 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M10,18 Q32,12 54,18" fill="none" stroke="#FCA5A5" strokeWidth="2" opacity="0.6" />
          <rect x="25" y="7" width="14" height="9.5" rx="2.5" fill="#FACC15" stroke="#854D0E" strokeWidth="2" />
          <OneGoggle id={id} />
          <path d="M23,39 Q32,45 41,39" fill="none" stroke="#1E1B18" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );
    case 6: // Doktor
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_1.5px_1.5px_rgba(0,0,0,0.2)]" aria-hidden="true">
          <MinionBody id={id} overallsTop="#14B8A6" overallsBottom="#0F766E" />
          <rect x="11" y="14.5" width="42" height="4.4" fill="#1E293B" />
          <circle cx="32" cy="14" r="7.5" fill="#E0F2FE" stroke="#0369A1" strokeWidth="2.5" />
          <circle cx="32" cy="14" r="2.4" fill="#0369A1" />
          <circle cx="29.5" cy="11.5" r="1.4" fill="#FFFFFF" />
          <TwoGoggles id={id} />
          {/* Medical mask */}
          <rect x="18" y="34" width="28" height="11" rx="4" fill="#CCFBF1" stroke="#0F766E" strokeWidth="2.2" />
          <line x1="11" y1="36.5" x2="18" y2="38" stroke="#0F766E" strokeWidth="2" />
          <line x1="53" y1="36.5" x2="46" y2="38" stroke="#0F766E" strokeWidth="2" />
        </svg>
      );
    case 7: // Kuchař
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_1.5px_1.5px_rgba(0,0,0,0.2)]" aria-hidden="true">
          <MinionBody id={id} overallsTop="#64748B" overallsBottom="#334155" />
          {/* Puffy white chef toque */}
          <path d="M14,18 C7,10 15,2 24,5 C28,-1 36,-1 40,5 C49,2 57,10 50,18 Z" fill="#FFFFFF" stroke="#475569" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="15" y="14.5" width="34" height="6" rx="2" fill="#E2E8F0" stroke="#475569" strokeWidth="2.2" />
          <TwoGoggles id={id} />
          {/* Classic curly chef mustache */}
          <path d="M19,38 Q26,32 32,37 Q38,32 45,38 Q38,43 32,39.5 Q26,43 19,38 Z" fill="#3B1602" />
        </svg>
      );
    case 8: // Superhrdina
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_1.5px_1.5px_rgba(0,0,0,0.2)]" aria-hidden="true">
          <path d="M4,58 L13,29 L51,29 L60,58 Z" fill="#6366F1" stroke="#312E81" strokeWidth="2.6" strokeLinejoin="round" />
          <MinionBody id={id} overallsTop="#4F46E5" overallsBottom="#312E81" />
          {/* Hero domino mask */}
          <path d="M10.5,20 L53.5,20 L51,32 L37,29.5 L32,34 L27,29.5 L13,32 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2.4" strokeLinejoin="round" />
          <circle cx="23.2" cy="25.5" r="4.8" fill="#FFFFFF" stroke="#7F1D1D" strokeWidth="1.2" />
          <circle cx="40.8" cy="25.5" r="4.8" fill="#FFFFFF" stroke="#7F1D1D" strokeWidth="1.2" />
          <circle cx="23.2" cy="25.5" r="2.2" fill="#0F172A" />
          <circle cx="40.8" cy="25.5" r="2.2" fill="#0F172A" />
          <circle cx="22.1" cy="24.4" r="1" fill="#FFFFFF" />
          <circle cx="39.7" cy="24.4" r="1" fill="#FFFFFF" />
          <path d="M23,39 Q32,44.5 41,39" fill="none" stroke="#1E1B18" strokeWidth="2.7" strokeLinecap="round" />
        </svg>
      );
    case 9: // Havajský
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_1.5px_1.5px_rgba(0,0,0,0.2)]" aria-hidden="true">
          <MinionBody id={id} overallsTop="#22C55E" overallsBottom="#15803D" />
          <TwoGoggles id={id} />
          {/* Hibiscus flower */}
          <circle cx="48" cy="13" r="5" fill="#EC4899" stroke="#831843" strokeWidth="1.4" />
          <circle cx="53" cy="18" r="5" fill="#F472B6" stroke="#831843" strokeWidth="1.4" />
          <circle cx="43" cy="18" r="5" fill="#F472B6" stroke="#831843" strokeWidth="1.4" />
          <circle cx="48" cy="16.5" r="2.8" fill="#FACC15" />
          {/* Colorful flower lei */}
          <circle cx="17" cy="43" r="4.4" fill="#EC4899" stroke="#831843" strokeWidth="1.3" />
          <circle cx="24.5" cy="45.8" r="4.4" fill="#F97316" stroke="#9A3412" strokeWidth="1.3" />
          <circle cx="32" cy="46.8" r="4.4" fill="#FACC15" stroke="#854D0E" strokeWidth="1.3" />
          <circle cx="39.5" cy="45.8" r="4.4" fill="#22C55E" stroke="#14532D" strokeWidth="1.3" />
          <circle cx="47" cy="43" r="4.4" fill="#38BDF8" stroke="#0369A1" strokeWidth="1.3" />
          <path d="M24,37.5 Q32,42 40,37.5" fill="none" stroke="#1E1B18" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
    case 10: // Detektiv
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_1.5px_1.5px_rgba(0,0,0,0.2)]" aria-hidden="true">
          <MinionBody id={id} overallsTop="#9333EA" overallsBottom="#581C87" />
          {/* Deerstalker cap */}
          <path d="M9,18 Q32,2 55,18 Z" fill="#9333EA" stroke="#3B0764" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="6" y="16" width="52" height="4.8" rx="2.4" fill="#6B21A8" stroke="#3B0764" strokeWidth="2" />
          <OneGoggle id={id} pupilDx={2} />
          {/* Magnifying glass */}
          <circle cx="49" cy="39" r="9.5" fill="#BAE6FD" fillOpacity="0.72" stroke="#0284C7" strokeWidth="3" />
          <line x1="56" y1="46" x2="61" y2="54" stroke="#78350F" strokeWidth="4.2" strokeLinecap="round" />
          <path d="M22,39.5 L34,38.5" stroke="#1E1B18" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );
    case 11: // Hudebník (DJ)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_1.5px_1.5px_rgba(0,0,0,0.2)]" aria-hidden="true">
          <MinionBody id={id} overallsTop="#06B6D4" overallsBottom="#0E7490" />
          {/* Neon cyan DJ headphones */}
          <path d="M8,28 C8,2 56,2 56,28" fill="none" stroke="#0F172A" strokeWidth="4.5" strokeLinecap="round" />
          <rect x="3" y="21" width="9" height="17" rx="4.5" fill="#22D3EE" stroke="#083344" strokeWidth="2.4" />
          <rect x="52" y="21" width="9" height="17" rx="4.5" fill="#22D3EE" stroke="#083344" strokeWidth="2.4" />
          <TwoGoggles id={id} />
          <path d="M23,38.5 Q32,45 41,38.5" fill="none" stroke="#1E1B18" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );
    case 12: // Zamilovaný
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_1.5px_1.5px_rgba(0,0,0,0.2)]" aria-hidden="true">
          <MinionBody id={id} overallsTop="#EC4899" overallsBottom="#BE185D" />
          <rect x="9.5" y="22.2" width="45" height="6.4" rx="2.6" fill="#111827" />
          {/* Glossy heart eyes */}
          <path d="M23,33 C14,27 14,19 20,19 C22,19 23,21 23,21 C23,21 24,19 26,19 C32,19 32,27 23,33 Z" fill="#FF2A6D" stroke="#881337" strokeWidth="2.2" />
          <path d="M41,33 C32,27 32,19 38,19 C40,19 41,21 41,21 C41,21 42,19 44,19 C50,19 50,27 41,33 Z" fill="#FF2A6D" stroke="#881337" strokeWidth="2.2" />
          <circle cx="19.5" cy="23" r="1.7" fill="#FFFFFF" opacity="0.85" />
          <circle cx="37.5" cy="23" r="1.7" fill="#FFFFFF" opacity="0.85" />
          <path d="M24,39 Q32,45.5 40,39" fill="none" stroke="#1E1B18" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );
    case 13: // Rozespalý
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_1.5px_1.5px_rgba(0,0,0,0.2)]" aria-hidden="true">
          <MinionBody id={id} overallsTop="#38BDF8" overallsBottom="#0284C7" />
          {/* Polka-dot sleeping nightcap */}
          <path d="M12,18 Q26,1 55,14 L46,20 Z" fill="#0EA5E9" stroke="#0C4A6E" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="29" cy="12" r="2.2" fill="#FFFFFF" opacity="0.9" />
          <circle cx="40" cy="13" r="2" fill="#FFFFFF" opacity="0.9" />
          <circle cx="56" cy="15" r="4.5" fill="#FFFFFF" stroke="#0C4A6E" strokeWidth="2.2" />
          <TwoGoggles id={id} />
          {/* Heavy sleepy eyelids */}
          <path d="M15,24.5 L31.5,24.5 L31.5,20.5 Q23,16.5 15,20.5 Z" fill="#FFD814" stroke="#6B3400" strokeWidth="1.5" />
          <path d="M32.5,24.5 L49,24.5 L49,20.5 Q41,16.5 32.5,20.5 Z" fill="#FFD814" stroke="#6B3400" strokeWidth="1.5" />
          <ellipse cx="32" cy="39.5" rx="4.2" ry="4.8" fill="#1E1B18" />
        </svg>
      );
    case 14: // Zmrzlinář
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_1.5px_1.5px_rgba(0,0,0,0.2)]" aria-hidden="true">
          <MinionBody id={id} overallsTop="#F97316" overallsBottom="#C2410C" />
          <TwoGoggles id={id} lx={1.5} rx={1.5} />
          <path d="M22,38.5 Q32,44.5 40,38.5" fill="none" stroke="#1E1B18" strokeWidth="2.6" strokeLinecap="round" />
          {/* Tall rainbow ice-cream cone */}
          <polygon points="44,39 59,39 51.5,58" fill="#F59E0B" stroke="#78350F" strokeWidth="2.3" strokeLinejoin="round" />
          <circle cx="51.5" cy="34.5" r="7.5" fill="#F43F5E" stroke="#881337" strokeWidth="2.2" />
          <circle cx="51.5" cy="25.5" r="6" fill="#38BDF8" stroke="#0369A1" strokeWidth="2.2" />
          <circle cx="51.5" cy="18.5" r="2.8" fill="#EF4444" />
        </svg>
      );
    case 15: // Sportovec
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_1.5px_1.5px_rgba(0,0,0,0.2)]" aria-hidden="true">
          <MinionBody id={id} overallsTop="#84CC16" overallsBottom="#4D7C0F" />
          {/* Red-white athletic headband */}
          <rect x="11" y="13.5" width="42" height="7" rx="2.5" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2.2" />
          <line x1="12.5" y1="17" x2="51.5" y2="17" stroke="#FFFFFF" strokeWidth="2.2" />
          <OneGoggle id={id} />
          <path d="M23,39 Q32,44.5 41,39" fill="none" stroke="#1E1B18" strokeWidth="2.8" strokeLinecap="round" />
          {/* Soccer ball */}
          <circle cx="51" cy="49" r="9" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.4" />
          <polygon points="51,45 54.5,47.5 53,51.5 49,51.5 47.5,47.5" fill="#0F172A" />
        </svg>
      );
    case 16: // Zmatený
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_1.5px_1.5px_rgba(0,0,0,0.2)]" aria-hidden="true">
          <path d="M21,11 L15,2 M29,9 L28,1 M36,9 L40,1 M44,11 L51,3" stroke="#111827" strokeWidth="2.8" strokeLinecap="round" />
          <MinionBody id={id} />
          <TwoGoggles id={id} lx={2.4} ly={-1.8} rx={-2.4} ry={1.8} />
          {/* Goofy wavy mouth + sticking tongue */}
          <path d="M21,38 Q26,34 32,38.5 Q38,43 43,38" fill="none" stroke="#1E1B18" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M28,38.5 Q32,48.5 36,39.5 Z" fill="#FB7185" stroke="#9F1239" strokeWidth="2" />
        </svg>
      );
    case 17: // Fialový zlý
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_1.5px_1.5px_rgba(0,0,0,0.2)]" aria-hidden="true">
          {/* Wild crazy purple hair */}
          <path d="M12,18 L4,6 L19,12 L19,1 L29,10 L35,0 L41,10 L51,2 L48,13 L60,7 L53,19 Z" fill="#9333EA" stroke="#3B0764" strokeWidth="2.3" strokeLinejoin="round" />
          <MinionBody id={id} purple overallsTop="#334155" overallsBottom="#0F172A" />
          <TwoGoggles id={id} lx={1.5} rx={-1.5} />
          {/* Mischievous jagged fangs */}
          <path d="M19,38 Q32,45 45,38" fill="none" stroke="#1E1B18" strokeWidth="2.8" strokeLinecap="round" />
          <polygon points="22,39 25.5,45.5 29,40" fill="#FFFFFF" stroke="#1E1B18" strokeWidth="1.7" />
          <polygon points="35,40 38.5,45.5 42,39" fill="#FFFFFF" stroke="#1E1B18" strokeWidth="1.7" />
        </svg>
      );
    case 18: // Ninja
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_1.5px_1.5px_rgba(0,0,0,0.2)]" aria-hidden="true">
          <MinionBody id={id} overallsTop="#1E293B" overallsBottom="#020617" />
          {/* Black ninja mask hood */}
          <path d="M11,28 C11,10 19,9 32,9 C45,9 53,10 53,28 L53,43 L11,43 Z" fill="#0F172A" stroke="#020617" strokeWidth="2.2" />
          {/* Face cutout */}
          <rect x="13" y="20" width="38" height="11.5" rx="5.5" fill="#FFD814" stroke="#6B3400" strokeWidth="1.6" />
          {/* Red ninja headband + flowing tails */}
          <rect x="10" y="13.5" width="44" height="5.5" rx="2.4" fill="#EF4444" stroke="#7F1D1D" strokeWidth="1.8" />
          <path d="M53,16 L62,11 L59,20 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="1.6" />
          <TwoGoggles id={id} />
        </svg>
      );
    case 19: // Astronaut
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_1.5px_1.5px_rgba(0,0,0,0.2)]" aria-hidden="true">
          <MinionBody id={id} overallsTop="#E2E8F0" overallsBottom="#94A3B8" />
          <TwoGoggles id={id} />
          <path d="M24,38.5 Q32,43.5 40,38.5" fill="none" stroke="#1E1B18" strokeWidth="2.6" strokeLinecap="round" />
          {/* Glossy round glass space helmet */}
          <circle cx="32" cy="28" r="24.5" fill="#BAE6FD" fillOpacity="0.24" stroke="#38BDF8" strokeWidth="3.2" />
          <path d="M14,19 Q21,9 34,9" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" opacity="0.88" />
          <rect x="15" y="45" width="34" height="5.5" rx="2.5" fill="#0284C7" stroke="#0C4A6E" strokeWidth="2" />
        </svg>
      );
    case 20: // Kovboj
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_1.5px_1.5px_rgba(0,0,0,0.2)]" aria-hidden="true">
          <MinionBody id={id} overallsTop="#B45309" overallsBottom="#78350F" />
          {/* Western cowboy hat */}
          <path d="M4,18 Q32,24 60,18 Q54,13 46,14 L42,4 Q32,7 22,4 L18,14 Q10,13 4,18 Z" fill="#D97706" stroke="#451A03" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="18" y="13" width="28" height="3.8" fill="#EF4444" />
          <OneGoggle id={id} />
          {/* Red cowboy bandana */}
          <polygon points="15,41 49,41 32,52" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M23,37 Q32,41.5 41,37" fill="none" stroke="#1E1B18" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
    case 21: // Santa
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_1.5px_1.5px_rgba(0,0,0,0.2)]" aria-hidden="true">
          <MinionBody id={id} overallsTop="#EF4444" overallsBottom="#B91C1C" />
          {/* Festive Santa hat */}
          <path d="M10,19 Q26,0 56,12 L46,19 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="9" y="15.5" width="46" height="6" rx="3" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.8" />
          <circle cx="57" cy="14" r="4.6" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.8" />
          <TwoGoggles id={id} />
          {/* Fluffy white Santa beard */}
          <path d="M17,37 Q32,54 47,37 Q42,42 32,41 Q22,42 17,37 Z" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
        </svg>
      );
    case 22: // Rocker
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_1.5px_1.5px_rgba(0,0,0,0.2)]" aria-hidden="true">
          {/* Spiky hot-magenta punk mohawk */}
          <polygon points="22,12 24,2 30,8 33,0 37,8 42,2 43,12" fill="#EC4899" stroke="#831843" strokeWidth="2.3" strokeLinejoin="round" />
          <MinionBody id={id} overallsTop="#1E293B" overallsBottom="#020617" />
          {/* Star rockstar sunglasses */}
          <polygon points="23,17 25.5,22.5 31.5,23 26.8,26.8 28.2,32.5 23,29.3 17.8,32.5 19.2,26.8 14.5,23 20.5,22.5" fill="#EC4899" stroke="#FFFFFF" strokeWidth="1.8" strokeLinejoin="round" />
          <polygon points="41,17 43.5,22.5 49.5,23 44.8,26.8 46.2,32.5 41,29.3 35.8,32.5 37.2,26.8 32.5,23 38.5,22.5" fill="#EC4899" stroke="#FFFFFF" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M22,39 Q32,45.5 42,38.5" fill="none" stroke="#1E1B18" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );
    case 23: // Kouzelník
    default:
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_1.5px_1.5px_rgba(0,0,0,0.2)]" aria-hidden="true">
          <MinionBody id={id} overallsTop="#6366F1" overallsBottom="#3730A3" />
          {/* Starry wizard hat */}
          <polygon points="10,18 32,0 54,18" fill="#4F46E5" stroke="#1E1B4B" strokeWidth="2.5" strokeLinejoin="round" />
          <ellipse cx="32" cy="18.5" rx="25" ry="4.5" fill="#6366F1" stroke="#1E1B4B" strokeWidth="2.2" />
          <circle cx="32" cy="10" r="2.6" fill="#FACC15" />
          <circle cx="24" cy="14" r="1.8" fill="#FACC15" />
          <circle cx="40" cy="14" r="1.8" fill="#FACC15" />
          <OneGoggle id={id} />
          <path d="M23,38.5 Q32,44.5 41,38.5" fill="none" stroke="#1E1B18" strokeWidth="2.7" strokeLinecap="round" />
        </svg>
      );
  }
};
