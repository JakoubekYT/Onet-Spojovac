import React from 'react';

interface ArtProps {
  index: number;
}

const SparkleEyes: React.FC<{ lx: number; rx: number; y: number; r?: number }> = ({
  lx,
  rx,
  y,
  r = 3.8,
}) => (
  <>
    <circle cx={lx} cy={y} r={r} fill="#14131A" />
    <circle cx={rx} cy={y} r={r} fill="#14131A" />
    <circle cx={lx - r * 0.28} cy={y - r * 0.3} r={r * 0.42} fill="#FFFFFF" />
    <circle cx={rx - r * 0.28} cy={y - r * 0.3} r={r * 0.42} fill="#FFFFFF" />
    <circle cx={lx + r * 0.3} cy={y + r * 0.28} r={r * 0.2} fill="#FFFFFF" />
    <circle cx={rx + r * 0.3} cy={y + r * 0.28} r={r * 0.2} fill="#FFFFFF" />
  </>
);

const GlossyHighlight: React.FC<{ cx?: number; cy?: number; rx?: number; ry?: number }> = ({
  cx = 24,
  cy = 24,
  rx = 8,
  ry = 3.5,
}) => (
  <ellipse
    cx={cx}
    cy={cy}
    rx={rx}
    ry={ry}
    transform={`rotate(-22 ${cx} ${cy})`}
    fill="#FFFFFF"
    opacity="0.45"
  />
);

/**
 * 24 hyper-saturated, glossy, thick-outlined arcade animal sprites.
 */
export const AnimalsArt: React.FC<ArtProps> = ({ index }) => {
  switch (index) {
    case 0: // Kočička (Vibrant tangerine tabby cat)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <polygon points="10,30 14,7 29,21" fill="#FF7A00" stroke="#5C1D00" strokeWidth="2.8" strokeLinejoin="round" />
          <polygon points="54,30 50,7 35,21" fill="#FF7A00" stroke="#5C1D00" strokeWidth="2.8" strokeLinejoin="round" />
          <polygon points="15,24 17,13 24,21" fill="#FFABCE" />
          <polygon points="49,24 47,13 40,21" fill="#FFABCE" />
          <ellipse cx="32" cy="37" rx="22" ry="19" fill="#FF8C1A" stroke="#5C1D00" strokeWidth="2.8" />
          <path d="M13,44 Q32,56 51,44 Q46,54 32,55 Q18,54 13,44 Z" fill="#E65C00" opacity="0.45" />
          <GlossyHighlight cx={23} cy={25} rx={7} ry={3} />
          <path d="M27,19 L27,26 M32,18 L32,27 M37,19 L37,26" stroke="#9A3400" strokeWidth="3" strokeLinecap="round" />
          <SparkleEyes lx={23} rx={41} y={35} />
          <ellipse cx="16" cy="41" rx="4" ry="2.4" fill="#FF5C8A" opacity="0.65" />
          <ellipse cx="48" cy="41" rx="4" ry="2.4" fill="#FF5C8A" opacity="0.65" />
          <polygon points="28.5,40 35.5,40 32,44" fill="#FF2A6D" />
          <path d="M26,46 Q29,49.5 32,45 Q35,49.5 38,46" fill="none" stroke="#5C1D00" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M7,36 L16,38 M8,42 L16,41 M57,36 L48,38 M56,42 L48,41" stroke="#5C1D00" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 1: // Pejsek (Sunny Shiba Inu)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <polygon points="9,29 15,7 28,20" fill="#FFB703" stroke="#5C3000" strokeWidth="2.8" strokeLinejoin="round" />
          <polygon points="55,29 49,7 36,20" fill="#FFB703" stroke="#5C3000" strokeWidth="2.8" strokeLinejoin="round" />
          <polygon points="15,24 17,13 24,20" fill="#FFF3B0" />
          <polygon points="49,24 47,13 40,20" fill="#FFF3B0" />
          <ellipse cx="32" cy="37" rx="23" ry="19" fill="#FFCA28" stroke="#5C3000" strokeWidth="2.8" />
          <path d="M12,41 Q21,33 32,38 Q43,33 52,41 Q47,55 32,55 Q17,55 12,41 Z" fill="#FFFDF5" />
          <GlossyHighlight cx={23} cy={24} rx={7} ry={3} />
          <circle cx="22.5" cy="30" r="3" fill="#FFFDF5" />
          <circle cx="41.5" cy="30" r="3" fill="#FFFDF5" />
          <SparkleEyes lx={22.5} rx={41.5} y={36} />
          <ellipse cx="32" cy="41.5" rx="4.5" ry="3.2" fill="#231917" />
          <ellipse cx="32" cy="49" rx="3.4" ry="3.2" fill="#FF477E" stroke="#9D174D" strokeWidth="1.4" />
          <path d="M27,46 Q32,50.5 37,46" fill="none" stroke="#5C3000" strokeWidth="2.3" strokeLinecap="round" />
        </svg>
      );
    case 2: // Panda (Emerald bamboo glossy panda)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <circle cx="14" cy="17" r="9" fill="#1E2436" stroke="#0B0F1A" strokeWidth="2.5" />
          <circle cx="50" cy="17" r="9" fill="#1E2436" stroke="#0B0F1A" strokeWidth="2.5" />
          <ellipse cx="32" cy="37" rx="23" ry="19.5" fill="#FFFFFF" stroke="#1E2436" strokeWidth="2.8" />
          <path d="M12,44 Q32,56 52,44 Q46,56 32,56 Q18,56 12,44 Z" fill="#CBD5E1" opacity="0.55" />
          <ellipse cx="21.5" cy="35" rx="7.5" ry="9" transform="rotate(-16 21.5 35)" fill="#1E2436" />
          <ellipse cx="42.5" cy="35" rx="7.5" ry="9" transform="rotate(16 42.5 35)" fill="#1E2436" />
          <circle cx="22.5" cy="33.5" r="3.4" fill="#FFFFFF" />
          <circle cx="41.5" cy="33.5" r="3.4" fill="#FFFFFF" />
          <circle cx="23" cy="33.5" r="1.9" fill="#0B0F1A" />
          <circle cx="41" cy="33.5" r="1.9" fill="#0B0F1A" />
          <circle cx="21.8" cy="32.2" r="1.1" fill="#FFFFFF" />
          <circle cx="40.2" cy="32.2" r="1.1" fill="#FFFFFF" />
          <ellipse cx="15" cy="43" rx="3.8" ry="2.3" fill="#FF6B9D" opacity="0.7" />
          <ellipse cx="49" cy="43" rx="3.8" ry="2.3" fill="#FF6B9D" opacity="0.7" />
          <ellipse cx="32" cy="42.5" rx="4.6" ry="3" fill="#1E2436" />
          <path d="M26.5,47 Q32,51.5 37.5,47" fill="none" stroke="#1E2436" strokeWidth="2.3" strokeLinecap="round" />
          <path d="M45,51 L57,36" stroke="#00C853" strokeWidth="4.6" strokeLinecap="round" />
          <ellipse cx="53.5" cy="34" rx="5.2" ry="2.8" transform="rotate(-35 53.5 34)" fill="#22E53E" stroke="#007A33" strokeWidth="1.5" />
        </svg>
      );
    case 3: // Liška (Fiery crimson-orange fox)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <polygon points="8,30 13,6 29,20" fill="#FF5400" stroke="#5A1400" strokeWidth="2.8" strokeLinejoin="round" />
          <polygon points="56,30 51,6 35,20" fill="#FF5400" stroke="#5A1400" strokeWidth="2.8" strokeLinejoin="round" />
          <polygon points="13,11 15,24 23,20" fill="#231917" />
          <polygon points="51,11 49,24 41,20" fill="#231917" />
          <path d="M9,35 Q9,17 32,17 Q55,17 55,35 Q53,50 32,56 Q11,50 9,35 Z" fill="#FF6D00" stroke="#5A1400" strokeWidth="2.8" />
          <path d="M10,37 Q22,38 32,55 Q42,38 54,37 Q51,50 32,56 Q13,50 10,37 Z" fill="#FFFDF5" />
          <GlossyHighlight cx={24} cy={23} rx={7} ry={3} />
          <SparkleEyes lx={22.5} rx={41.5} y={34} />
          <ellipse cx="16" cy="40" rx="3.8" ry="2.2" fill="#FF5C8A" opacity="0.65" />
          <ellipse cx="48" cy="40" rx="3.8" ry="2.2" fill="#FF5C8A" opacity="0.65" />
          <ellipse cx="32" cy="49" rx="4.8" ry="3.5" fill="#1C1917" />
          <circle cx="30.5" cy="48" r="1.2" fill="#FFFFFF" opacity="0.7" />
        </svg>
      );
    case 4: // Králíček (Vibrant bubblegum-pink bunny)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <ellipse cx="21" cy="18" rx="6.8" ry="15" transform="rotate(-12 21 18)" fill="#FFFFFF" stroke="#9D174D" strokeWidth="2.6" />
          <ellipse cx="43" cy="18" rx="6.8" ry="15" transform="rotate(12 43 18)" fill="#FFFFFF" stroke="#9D174D" strokeWidth="2.6" />
          <ellipse cx="21" cy="19" rx="3.6" ry="10" transform="rotate(-12 21 19)" fill="#FF4DB8" />
          <ellipse cx="43" cy="19" rx="3.6" ry="10" transform="rotate(12 43 19)" fill="#FF4DB8" />
          <ellipse cx="32" cy="41" rx="20.5" ry="17" fill="#FFF5FA" stroke="#9D174D" strokeWidth="2.7" />
          <GlossyHighlight cx={24} cy={30} rx={6.5} ry={2.8} />
          <SparkleEyes lx={23.5} rx={40.5} y={38.5} />
          <ellipse cx="17" cy="44" rx="4.2" ry="2.6" fill="#FF4DB8" opacity="0.65" />
          <ellipse cx="47" cy="44" rx="4.2" ry="2.6" fill="#FF4DB8" opacity="0.65" />
          <polygon points="29,42.5 35,42.5 32,46" fill="#FF1E8E" />
          <path d="M27,48.5 Q32,52 37,48.5" fill="none" stroke="#9D174D" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 5: // Medvídek (Rich caramel-chocolate bear)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <circle cx="14" cy="18" r="9" fill="#B45309" stroke="#451A03" strokeWidth="2.7" />
          <circle cx="50" cy="18" r="9" fill="#B45309" stroke="#451A03" strokeWidth="2.7" />
          <circle cx="14" cy="18" r="4.5" fill="#FFD166" />
          <circle cx="50" cy="18" r="4.5" fill="#FFD166" />
          <circle cx="32" cy="37" r="21" fill="#D97706" stroke="#451A03" strokeWidth="2.8" />
          <path d="M13,44 Q32,58 51,44 Q46,56 32,57 Q18,56 13,44 Z" fill="#92400E" opacity="0.5" />
          <GlossyHighlight cx={23} cy={24} rx={7} ry={3} />
          <ellipse cx="32" cy="44" rx="11.5" ry="8.5" fill="#FFF3C4" />
          <SparkleEyes lx={23} rx={41} y={32} />
          <ellipse cx="16" cy="39" rx="3.8" ry="2.2" fill="#FF6B8A" opacity="0.65" />
          <ellipse cx="48" cy="39" rx="3.8" ry="2.2" fill="#FF6B8A" opacity="0.65" />
          <ellipse cx="32" cy="40.5" rx="4.8" ry="3.4" fill="#3B1602" />
          <path d="M27,46.5 Q32,51 37,46.5" fill="none" stroke="#3B1602" strokeWidth="2.3" strokeLinecap="round" />
        </svg>
      );
    case 6: // Žabka (Neon-emerald glossy frog)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <circle cx="19" cy="20" r="10" fill="#22E53E" stroke="#005C14" strokeWidth="2.7" />
          <circle cx="45" cy="20" r="10" fill="#22E53E" stroke="#005C14" strokeWidth="2.7" />
          <ellipse cx="32" cy="39" rx="24" ry="17" fill="#22E53E" stroke="#005C14" strokeWidth="2.8" />
          <ellipse cx="32" cy="46" rx="17" ry="9" fill="#B9FBC0" />
          <GlossyHighlight cx={25} cy={29} rx={6.5} ry={2.6} />
          <circle cx="19" cy="20" r="6" fill="#FFFFFF" />
          <circle cx="45" cy="20" r="6" fill="#FFFFFF" />
          <SparkleEyes lx={19.5} rx={44.5} y={20} r={3.4} />
          <ellipse cx="15" cy="39" rx="4.5" ry="2.7" fill="#FF5C8A" opacity="0.75" />
          <ellipse cx="49" cy="39" rx="4.5" ry="2.7" fill="#FF5C8A" opacity="0.75" />
          <path d="M20,40 Q32,49 44,40" fill="none" stroke="#005C14" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );
    case 7: // Tučňák (Royal cobalt penguin with red scarf)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <ellipse cx="32" cy="35" rx="21.5" ry="23" fill="#0066CC" stroke="#002966" strokeWidth="2.8" />
          <path d="M17,28 Q24,21 32,27 Q40,21 47,28 Q49,54 32,56 Q15,54 17,28 Z" fill="#FFFFFF" />
          <GlossyHighlight cx={23} cy={18} rx={6.5} ry={2.8} />
          <SparkleEyes lx={23.5} rx={40.5} y={30} />
          <polygon points="25,35 39,35 32,44" fill="#FFB703" stroke="#9A4600" strokeWidth="2.2" strokeLinejoin="round" />
          <ellipse cx="18" cy="37" rx="3.8" ry="2.3" fill="#FF5C8A" opacity="0.75" />
          <ellipse cx="46" cy="37" rx="3.8" ry="2.3" fill="#FF5C8A" opacity="0.75" />
          <path d="M14,48 L50,48" stroke="#FF2A44" strokeWidth="6.2" strokeLinecap="round" />
          <path d="M40,48 L45,56" stroke="#FF2A44" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M16,48 L48,48" stroke="#FFE14D" strokeWidth="1.8" strokeDasharray="4 4" strokeLinecap="round" />
        </svg>
      );
    case 8: // Sova (Vivid royal-violet owl)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <polygon points="12,22 12,8 26,18" fill="#8B2CF5" stroke="#3B0764" strokeWidth="2.6" strokeLinejoin="round" />
          <polygon points="52,22 52,8 38,18" fill="#8B2CF5" stroke="#3B0764" strokeWidth="2.6" strokeLinejoin="round" />
          <ellipse cx="32" cy="36" rx="21.5" ry="21.5" fill="#9D4EDD" stroke="#3B0764" strokeWidth="2.8" />
          <ellipse cx="32" cy="47" rx="14" ry="9.5" fill="#F3E8FF" />
          <path d="M25,47 Q27,50 29,47 M35,47 Q37,50 39,47" fill="none" stroke="#9D4EDD" strokeWidth="2" strokeLinecap="round" />
          <circle cx="22.5" cy="30" r="9.2" fill="#FFFFFF" stroke="#3B0764" strokeWidth="2.4" />
          <circle cx="41.5" cy="30" r="9.2" fill="#FFFFFF" stroke="#3B0764" strokeWidth="2.4" />
          <circle cx="22.5" cy="30" r="5.5" fill="#FFCA00" />
          <circle cx="41.5" cy="30" r="5.5" fill="#FFCA00" />
          <SparkleEyes lx={22.5} rx={41.5} y={30} r={3.5} />
          <polygon points="27,36 37,36 32,44.5" fill="#FF8C00" stroke="#7C2D00" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );
    case 9: // Prasátko (Rosy bubblegum piggy)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <polygon points="10,27 9,10 25,18" fill="#FF477E" stroke="#800F2F" strokeWidth="2.7" strokeLinejoin="round" />
          <polygon points="54,27 55,10 39,18" fill="#FF477E" stroke="#800F2F" strokeWidth="2.7" strokeLinejoin="round" />
          <circle cx="32" cy="36" r="22" fill="#FF85A1" stroke="#800F2F" strokeWidth="2.8" />
          <path d="M13,43 Q32,57 51,43 Q46,56 32,57 Q18,56 13,43 Z" fill="#E01E5A" opacity="0.35" />
          <GlossyHighlight cx={23} cy={23} rx={7.5} ry={3.2} />
          <SparkleEyes lx={21.5} rx={42.5} y={30} />
          <ellipse cx="32" cy="41.5" rx="11.5" ry="7.8" fill="#FF477E" stroke="#800F2F" strokeWidth="2.3" />
          <ellipse cx="28" cy="41.5" rx="2.3" ry="3.4" fill="#590D22" />
          <ellipse cx="36" cy="41.5" rx="2.3" ry="3.4" fill="#590D22" />
        </svg>
      );
    case 10: // Kuřátko (Radiant golden chick)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <path d="M30,16 Q26,5 33,8 Q38,4 38,15" fill="#FFD60A" stroke="#9A5B00" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="32" cy="37" r="21.5" fill="#FFE01B" stroke="#9A5B00" strokeWidth="2.8" />
          <path d="M13,44 Q32,58 51,44 Q46,57 32,58 Q18,57 13,44 Z" fill="#F59E0B" opacity="0.45" />
          <GlossyHighlight cx={23} cy={24} rx={7.5} ry={3.2} />
          <SparkleEyes lx={22.5} rx={41.5} y={33} />
          <ellipse cx="15.5" cy="40" rx="4.2" ry="2.6" fill="#FF5C8A" opacity="0.7" />
          <ellipse cx="48.5" cy="40" rx="4.2" ry="2.6" fill="#FF5C8A" opacity="0.7" />
          <polygon points="26,38.5 38,38.5 32,46.5" fill="#FF6B00" stroke="#8F2D00" strokeWidth="2.1" strokeLinejoin="round" />
        </svg>
      );
    case 11: // Koala (Blue-silver cute koala)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <circle cx="12" cy="27" r="11" fill="#7C92AE" stroke="#1E293B" strokeWidth="2.7" />
          <circle cx="52" cy="27" r="11" fill="#7C92AE" stroke="#1E293B" strokeWidth="2.7" />
          <circle cx="12" cy="27" r="6" fill="#FFFFFF" />
          <circle cx="52" cy="27" r="6" fill="#FFFFFF" />
          <ellipse cx="32" cy="38" rx="19" ry="18" fill="#A5B8D0" stroke="#1E293B" strokeWidth="2.8" />
          <GlossyHighlight cx={24} cy={26} rx={6.5} ry={2.8} />
          <SparkleEyes lx={22} rx={42} y={35} r={3.5} />
          <ellipse cx="17" cy="42" rx="3.8" ry="2.2" fill="#FF6B9D" opacity="0.7" />
          <ellipse cx="47" cy="42" rx="3.8" ry="2.2" fill="#FF6B9D" opacity="0.7" />
          <ellipse cx="32" cy="40" rx="6" ry="8.8" fill="#1E293B" />
          <ellipse cx="30" cy="37" rx="1.6" ry="2.6" fill="#FFFFFF" opacity="0.35" />
          <path d="M27,50 Q32,53 37,50" fill="none" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 12: // Tygřík (Electric tangerine tiger)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <circle cx="15" cy="18" r="8.5" fill="#FF7B00" stroke="#5C1D00" strokeWidth="2.7" />
          <circle cx="49" cy="18" r="8.5" fill="#FF7B00" stroke="#5C1D00" strokeWidth="2.7" />
          <ellipse cx="32" cy="37" rx="22" ry="19" fill="#FF8C00" stroke="#5C1D00" strokeWidth="2.8" />
          <GlossyHighlight cx={23} cy={25} rx={6} ry={2.6} />
          <path d="M26,19 L32,27 L38,19 M10,33 L18,35 M10,40 L17,40 M54,33 L46,35 M54,40 L47,40" stroke="#1C1917" strokeWidth="3.2" strokeLinecap="round" fill="none" />
          <ellipse cx="32" cy="44.5" rx="10" ry="7.2" fill="#FFFDF5" />
          <SparkleEyes lx={23} rx={41} y={34.5} />
          <polygon points="27.5,40 36.5,40 32,44.5" fill="#FF2E63" />
          <path d="M27.5,47.5 Q32,51 36.5,47.5" fill="none" stroke="#1C1917" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 13: // Lvíček (Radiant fiery-mane lion)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <circle cx="32" cy="34" r="25" fill="#D94E00" stroke="#6B1E00" strokeWidth="2.6" strokeDasharray="8 3" />
          <circle cx="32" cy="34" r="22.5" fill="#FF6B00" />
          <circle cx="17" cy="19" r="6.5" fill="#FFBE0B" stroke="#7C2D00" strokeWidth="2.3" />
          <circle cx="47" cy="19" r="6.5" fill="#FFBE0B" stroke="#7C2D00" strokeWidth="2.3" />
          <circle cx="32" cy="36" r="16.5" fill="#FFE169" stroke="#7C2D00" strokeWidth="2.5" />
          <GlossyHighlight cx={25} cy={26} rx={6} ry={2.5} />
          <SparkleEyes lx={25} rx={39} y={34} r={3.4} />
          <ellipse cx="20" cy="40" rx="3.4" ry="2" fill="#FF5C8A" opacity="0.7" />
          <ellipse cx="44" cy="40" rx="3.4" ry="2" fill="#FF5C8A" opacity="0.7" />
          <polygon points="28,39 36,39 32,43.5" fill="#7C2D00" />
          <path d="M27.5,46 Q32,49.5 36.5,46" fill="none" stroke="#7C2D00" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 14: // Opička (Warm cocoa monkey)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <circle cx="10.5" cy="33" r="8.5" fill="#A04000" stroke="#451A03" strokeWidth="2.6" />
          <circle cx="53.5" cy="33" r="8.5" fill="#A04000" stroke="#451A03" strokeWidth="2.6" />
          <circle cx="10.5" cy="33" r="4.5" fill="#FFD699" />
          <circle cx="53.5" cy="33" r="4.5" fill="#FFD699" />
          <circle cx="32" cy="35" r="20" fill="#BA4A00" stroke="#451A03" strokeWidth="2.8" />
          <path d="M17,33 Q19,21 32,27 Q45,21 47,33 Q49,51 32,52 Q15,51 17,33 Z" fill="#FFE5B4" />
          <GlossyHighlight cx={24} cy={20} rx={6} ry={2.5} />
          <SparkleEyes lx={24.5} rx={39.5} y={33} r={3.5} />
          <ellipse cx="19" cy="40" rx="3.6" ry="2.2" fill="#FF5C8A" opacity="0.65" />
          <ellipse cx="45" cy="40" rx="3.6" ry="2.2" fill="#FF5C8A" opacity="0.65" />
          <path d="M24,43 Q32,49 40,43" fill="none" stroke="#451A03" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 15: // Jednorožec (Neon-rainbow unicorn)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <polygon points="26,22 32,3 38,22" fill="#FFD60A" stroke="#9A5B00" strokeWidth="2.3" strokeLinejoin="round" />
          <path d="M28.5,16 L35.5,16 M29.5,11 L34.5,11" stroke="#FF2A85" strokeWidth="2.2" />
          <polygon points="12,28 16,13 25,23" fill="#FF4DB8" stroke="#800F4D" strokeWidth="2.3" strokeLinejoin="round" />
          <polygon points="52,28 48,13 39,23" fill="#00D4FF" stroke="#005C80" strokeWidth="2.3" strokeLinejoin="round" />
          <ellipse cx="32" cy="39" rx="20" ry="18" fill="#FFFFFF" stroke="#8B00B8" strokeWidth="2.7" />
          <path d="M14,26 Q23,17 32,25 Q41,17 50,26 Q42,29 32,27 Q22,29 14,26 Z" fill="#FF38E0" />
          <SparkleEyes lx={23.5} rx={40.5} y={37} r={3.6} />
          <ellipse cx="32" cy="47.5" rx="10" ry="6.2" fill="#FFD6F2" />
          <circle cx="28.5" cy="46.5" r="1.6" fill="#C90076" />
          <circle cx="35.5" cy="46.5" r="1.6" fill="#C90076" />
        </svg>
      );
    case 16: // Velryba (Electric cyan-aqua whale)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <path d="M32,19 L32,8 M32,11 Q24,4 20,11 M32,11 Q40,4 44,11" fill="none" stroke="#00B4FF" strokeWidth="3" strokeLinecap="round" />
          <path d="M10,39 Q10,19 32,19 Q54,19 54,39 Q54,53 32,53 Q10,53 10,39 Z" fill="#00C4FF" stroke="#004C80" strokeWidth="2.8" />
          <path d="M12,42 Q24,44 32,44 Q40,44 52,42 Q48,53 32,53 Q16,53 12,42 Z" fill="#E0FAFF" />
          <GlossyHighlight cx={23} cy={26} rx={8} ry={3.2} />
          <SparkleEyes lx={23} rx={41} y={35} />
          <ellipse cx="16" cy="40" rx="3.8" ry="2.2" fill="#FF5C8A" opacity="0.7" />
          <ellipse cx="48" cy="40" rx="3.8" ry="2.2" fill="#FF5C8A" opacity="0.7" />
          <path d="M27,41 Q32,45.5 37,41" fill="none" stroke="#004C80" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 17: // Ježek (Warm chestnut spiky hedgehog)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <polygon points="32,6 41,14 52,13 53,24 60,34 52,45 47,54 17,54 12,45 4,34 11,24 12,13 23,14" fill="#8B5A2B" stroke="#3D1F00" strokeWidth="2.6" strokeLinejoin="round" />
          <ellipse cx="32" cy="39" rx="17" ry="15" fill="#FFF3D6" stroke="#5C3000" strokeWidth="2.4" />
          <SparkleEyes lx={24} rx={40} y={36} r={3.4} />
          <ellipse cx="32" cy="43.5" rx="4.2" ry="3.2" fill="#291709" />
          <ellipse cx="19" cy="42" rx="3.5" ry="2.2" fill="#FF5C8A" opacity="0.7" />
          <ellipse cx="45" cy="42" rx="3.5" ry="2.2" fill="#FF5C8A" opacity="0.7" />
        </svg>
      );
    case 18: // Papoušek (NEW! Vivid crimson parrot inspired by reference)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          {/* Crest feathers */}
          <path d="M26,15 Q24,5 32,11 Q37,4 40,14" fill="#FF1E42" stroke="#7A0016" strokeWidth="2.4" strokeLinejoin="round" />
          <circle cx="32" cy="36" r="21.5" fill="#FF2442" stroke="#7A0016" strokeWidth="2.8" />
          <path d="M13,44 Q32,58 51,44 Q46,57 32,58 Q18,57 13,44 Z" fill="#C70022" opacity="0.5" />
          <GlossyHighlight cx={23} cy={22} rx={7} ry={3} />
          {/* White eye patches */}
          <ellipse cx="22" cy="33" rx="7.5" ry="8.5" fill="#FFFFFF" stroke="#7A0016" strokeWidth="1.8" />
          <ellipse cx="42" cy="33" rx="7.5" ry="8.5" fill="#FFFFFF" stroke="#7A0016" strokeWidth="1.8" />
          <SparkleEyes lx={23} rx={41} y={33} r={3.8} />
          {/* Glossy curved golden beak */}
          <path d="M25,38 Q32,33 39,38 Q39,50 32,53 Q25,50 25,38 Z" fill="#FFC300" stroke="#7A3E00" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M27,44 Q32,47 37,44" fill="none" stroke="#7A3E00" strokeWidth="2" strokeLinecap="round" />
          {/* Cyan cheek accent */}
          <circle cx="15" cy="42" r="3" fill="#00C4FF" />
          <circle cx="49" cy="42" r="3" fill="#00C4FF" />
        </svg>
      );
    case 19: // Delfín (NEW! Glossy cobalt-blue dolphin inspired by reference)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          {/* Dorsal fin */}
          <path d="M28,16 Q34,4 43,16 Z" fill="#1E88FF" stroke="#003580" strokeWidth="2.5" strokeLinejoin="round" />
          {/* Side flippers */}
          <ellipse cx="10" cy="42" rx="6" ry="3.5" transform="rotate(-35 10 42)" fill="#1E88FF" stroke="#003580" strokeWidth="2.3" />
          <ellipse cx="54" cy="42" rx="6" ry="3.5" transform="rotate(35 54 42)" fill="#1E88FF" stroke="#003580" strokeWidth="2.3" />
          <ellipse cx="32" cy="37" rx="21.5" ry="20" fill="#2998FF" stroke="#003580" strokeWidth="2.8" />
          <path d="M13,41 Q23,36 32,39 Q41,36 51,41 Q47,56 32,56 Q17,56 13,41 Z" fill="#E6F4FF" />
          <GlossyHighlight cx={23} cy={24} rx={8} ry={3.3} />
          <SparkleEyes lx={22} rx={42} y={33} />
          <ellipse cx="32" cy="43" rx="7" ry="4.5" fill="#70C4FF" stroke="#003580" strokeWidth="2" />
          <path d="M27,48 Q32,52 37,48" fill="none" stroke="#003580" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 20: // Sloník (NEW! Bright sky-blue baby elephant)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <ellipse cx="11" cy="35" rx="9.5" ry="15" transform="rotate(-10 11 35)" fill="#38BDF8" stroke="#004C80" strokeWidth="2.6" />
          <ellipse cx="53" cy="35" rx="9.5" ry="15" transform="rotate(10 53 35)" fill="#38BDF8" stroke="#004C80" strokeWidth="2.6" />
          <ellipse cx="11" cy="36" rx="5" ry="9.5" fill="#FF85B3" />
          <ellipse cx="53" cy="36" rx="5" ry="9.5" fill="#FF85B3" />
          <circle cx="32" cy="34" r="19" fill="#4CC9F0" stroke="#004C80" strokeWidth="2.8" />
          <GlossyHighlight cx={24} cy={23} rx={7} ry={3} />
          <SparkleEyes lx={23.5} rx={40.5} y={31} />
          {/* Cute curled trunk */}
          <path d="M28,37 Q27,54 37,54 Q43,54 41,47 Q38,44 35,47" fill="#38BDF8" stroke="#004C80" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 21: // Žirafa (NEW! Sunny golden giraffe with spots)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <line x1="23" y1="20" x2="20" y2="9" stroke="#9A4600" strokeWidth="3.2" strokeLinecap="round" />
          <line x1="41" y1="20" x2="44" y2="9" stroke="#9A4600" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="20" cy="8.5" r="4.2" fill="#B45309" stroke="#451A03" strokeWidth="2" />
          <circle cx="44" cy="8.5" r="4.2" fill="#B45309" stroke="#451A03" strokeWidth="2" />
          <ellipse cx="13" cy="24" rx="6" ry="3.5" transform="rotate(-25 13 24)" fill="#FFC300" stroke="#7C2D00" strokeWidth="2.2" />
          <ellipse cx="51" cy="24" rx="6" ry="3.5" transform="rotate(25 51 24)" fill="#FFC300" stroke="#7C2D00" strokeWidth="2.2" />
          <ellipse cx="32" cy="37" rx="19" ry="20" fill="#FFD000" stroke="#7C2D00" strokeWidth="2.8" />
          <circle cx="19" cy="27" r="3.2" fill="#D95D00" />
          <circle cx="45" cy="28" r="2.8" fill="#D95D00" />
          <circle cx="32" cy="22" r="2.6" fill="#D95D00" />
          <ellipse cx="32" cy="46" rx="13" ry="9" fill="#FFF3C4" />
          <SparkleEyes lx={23.5} rx={40.5} y={34} />
          <circle cx="27.5" cy="44" r="1.8" fill="#7C2D00" />
          <circle cx="36.5" cy="44" r="1.8" fill="#7C2D00" />
          <path d="M27,49 Q32,52.5 37,49" fill="none" stroke="#7C2D00" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 22: // Chobotnice (NEW! Hyper-vibrant magenta octopus)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          {/* Curled tentacles */}
          <path d="M13,44 Q6,52 14,56 Q20,56 21,49 M23,49 Q23,58 30,56 M34,49 Q35,58 42,56 M51,44 Q58,52 50,56 Q44,56 43,49" fill="none" stroke="#E0007A" strokeWidth="5.2" strokeLinecap="round" />
          <circle cx="32" cy="30" r="20.5" fill="#FF2AA3" stroke="#7A0045" strokeWidth="2.8" />
          <GlossyHighlight cx={23} cy={19} rx={7.5} ry={3.2} />
          <SparkleEyes lx={23} rx={41} y={31} />
          <ellipse cx="16.5" cy="37" rx="3.8" ry="2.2" fill="#FFB3DA" opacity="0.8" />
          <ellipse cx="47.5" cy="37" rx="3.8" ry="2.2" fill="#FFB3DA" opacity="0.8" />
          <circle cx="32" cy="38.5" r="3.4" fill="#7A0045" />
          <circle cx="32" cy="38.5" r="1.8" fill="#FF85C8" />
        </svg>
      );
    case 23: // Včelka (NEW! Glossy honeybee with sparkly wings)
    default:
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          {/* Sparkly cyan wings */}
          <ellipse cx="16" cy="21" rx="9" ry="12" transform="rotate(-35 16 21)" fill="#B8F2FF" stroke="#0077B6" strokeWidth="2.2" />
          <ellipse cx="48" cy="21" rx="9" ry="12" transform="rotate(35 48 21)" fill="#B8F2FF" stroke="#0077B6" strokeWidth="2.2" />
          {/* Antennae */}
          <path d="M26,20 Q22,10 18,12 M38,20 Q42,10 46,12" fill="none" stroke="#1C1917" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="18" cy="12" r="2.6" fill="#1C1917" />
          <circle cx="46" cy="12" r="2.6" fill="#1C1917" />
          {/* Plump striped body */}
          <ellipse cx="32" cy="39" rx="21" ry="18" fill="#FFD60A" stroke="#451A03" strokeWidth="2.8" />
          <path d="M13,43 Q32,48 51,43" fill="none" stroke="#1C1917" strokeWidth="4.8" />
          <path d="M18,51 Q32,55 46,51" fill="none" stroke="#1C1917" strokeWidth="4.2" />
          <GlossyHighlight cx={24} cy={27} rx={6.5} ry={2.8} />
          <SparkleEyes lx={23.5} rx={40.5} y={33} r={3.5} />
          <ellipse cx="17" cy="38" rx="3.4" ry="2" fill="#FF5C8A" opacity="0.75" />
          <ellipse cx="47" cy="38" rx="3.4" ry="2" fill="#FF5C8A" opacity="0.75" />
          <path d="M28,37.5 Q32,41 36,37.5" fill="none" stroke="#1C1917" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
  }
};
