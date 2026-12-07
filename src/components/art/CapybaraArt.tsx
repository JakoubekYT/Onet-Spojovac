import React from 'react';

interface ArtProps {
  index: number;
}

const CapyBase: React.FC<{
  closedEyes?: boolean;
  yOffset?: number;
}> = ({ closedEyes = false, yOffset = 0 }) => (
  <g transform={`translate(0, ${yOffset})`}>
    <ellipse cx="17.5" cy="24" rx="5.8" ry="6.8" transform="rotate(-22 17.5 24)" fill="#9E5120" stroke="#3D1905" strokeWidth="2.5" />
    <ellipse cx="46.5" cy="24" rx="5.8" ry="6.8" transform="rotate(22 46.5 24)" fill="#9E5120" stroke="#3D1905" strokeWidth="2.5" />
    <path
      d="M12,38 C12,21 20,18 32,18 C44,18 52,21 52,38 C52,50 45,54 32,54 C19,54 12,50 12,38 Z"
      fill="#C97336"
      stroke="#3D1905"
      strokeWidth="2.7"
    />
    {/* Glossy forehead sheen */}
    <ellipse cx="24" cy="25" rx="7" ry="2.8" transform="rotate(-18 24 25)" fill="#FFFFFF" opacity="0.34" />
    {/* Wide warm snout */}
    <ellipse cx="32" cy="43.5" rx="13.8" ry="9" fill="#A15321" />
    <ellipse cx="27.5" cy="40.5" rx="1.8" ry="2.4" fill="#230E03" />
    <ellipse cx="36.5" cy="40.5" rx="1.8" ry="2.4" fill="#230E03" />
    <path d="M26.5,46.5 Q32,49.5 37.5,46.5" fill="none" stroke="#230E03" strokeWidth="2.1" strokeLinecap="round" />
    {closedEyes ? (
      <>
        <path d="M18.5,33 Q23,36 27.5,33" fill="none" stroke="#230E03" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M36.5,33 Q41,36 45.5,33" fill="none" stroke="#230E03" strokeWidth="2.5" strokeLinecap="round" />
      </>
    ) : (
      <>
        <ellipse cx="22.5" cy="32" rx="3" ry="2.5" fill="#14131A" />
        <ellipse cx="41.5" cy="32" rx="3" ry="2.5" fill="#14131A" />
        <circle cx="21.5" cy="31" r="1.1" fill="#FFFFFF" />
        <circle cx="40.5" cy="31" r="1.1" fill="#FFFFFF" />
        <line x1="18.5" y1="29" x2="27" y2="29" stroke="#3D1905" strokeWidth="2" strokeLinecap="round" />
        <line x1="37" y1="29" x2="45.5" y2="29" stroke="#3D1905" strokeWidth="2" strokeLinecap="round" />
      </>
    )}
    <ellipse cx="16.5" cy="39.5" rx="3.5" ry="2.2" fill="#FF6B8A" opacity="0.65" />
    <ellipse cx="47.5" cy="39.5" rx="3.5" ry="2.2" fill="#FF6B8A" opacity="0.65" />
  </g>
);

/**
 * 24 hyper-saturated, glossy Capybara character sprites.
 */
export const CapybaraArt: React.FC<ArtProps> = ({ index }) => {
  switch (index) {
    case 0: // S pomerančem
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <CapyBase yOffset={3} />
          <circle cx="32" cy="14.5" r="9.2" fill="#FF7A00" stroke="#7C2D00" strokeWidth="2.4" />
          <ellipse cx="37" cy="7" rx="5" ry="2.6" transform="rotate(-25 37 7)" fill="#22E53E" stroke="#006614" strokeWidth="1.6" />
          <ellipse cx="28.5" cy="11.5" rx="3" ry="1.8" transform="rotate(-30 28.5 11.5)" fill="#FFFFFF" opacity="0.55" />
        </svg>
      );
    case 1: // V horkém prameni
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <path d="M17,13 Q14,8 17,4 M47,13 Q50,8 47,4" fill="none" stroke="#00D4FF" strokeWidth="2.8" strokeLinecap="round" />
          <CapyBase closedEyes yOffset={2} />
          <rect x="21" y="12" width="22" height="8.5" rx="3.2" fill="#FFFFFF" stroke="#475569" strokeWidth="2" />
          <path d="M5,46 Q15,41 26,46 Q36,51 47,46 Q55,43 59,46 L59,59 L5,59 Z" fill="#00B4FF" opacity="0.92" />
          <path d="M9,50 Q20,47 30,50 Q41,53 55,49" fill="none" stroke="#E0FAFF" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 2: // Sluneční brýle
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <CapyBase />
          <rect x="13" y="26.5" width="17" height="11" rx="3.4" fill="#0B0F1A" stroke="#FFE01B" strokeWidth="2.3" />
          <rect x="34" y="26.5" width="17" height="11" rx="3.4" fill="#0B0F1A" stroke="#FFE01B" strokeWidth="2.3" />
          <line x1="30" y1="30" x2="34" y2="30" stroke="#FFE01B" strokeWidth="2.8" />
          <line x1="16.5" y1="29.5" x2="21.5" y2="34.5" stroke="#00E5FF" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="37.5" y1="29.5" x2="42.5" y2="34.5" stroke="#00E5FF" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 3: // Spící
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <CapyBase closedEyes yOffset={2} />
          <circle cx="43" cy="46" r="6.8" fill="#80E5FF" stroke="#0066CC" strokeWidth="2.1" opacity="0.92" />
          <circle cx="40.5" cy="43.5" r="2" fill="#FFFFFF" />
          <text x="43" y="17" fontSize="13" fontWeight="900" fill="#8B2CF5">Z</text>
          <text x="51" y="11" fontSize="10" fontWeight="900" fill="#C77DFF">z</text>
        </svg>
      );
    case 4: // S kytarou
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <CapyBase yOffset={-2} />
          <line x1="11" y1="54" x2="50" y2="36" stroke="#5C2800" strokeWidth="4.6" strokeLinecap="round" />
          <circle cx="24" cy="49" r="10.2" fill="#FFB703" stroke="#7A3E00" strokeWidth="2.5" />
          <circle cx="24" cy="49" r="3.6" fill="#3D1905" />
          <rect x="46" y="32" width="8" height="6.5" rx="1.8" transform="rotate(-24 50 35)" fill="#FF1E42" stroke="#7A0016" strokeWidth="1.6" />
        </svg>
      );
    case 5: // S žabkou na hlavě
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <CapyBase yOffset={4} />
          <circle cx="25.5" cy="10.5" r="4.5" fill="#22E53E" stroke="#005C14" strokeWidth="2" />
          <circle cx="38.5" cy="10.5" r="4.5" fill="#22E53E" stroke="#005C14" strokeWidth="2" />
          <ellipse cx="32" cy="18" rx="12" ry="7" fill="#22E53E" stroke="#005C14" strokeWidth="2.3" />
          <circle cx="25.5" cy="10.5" r="2" fill="#0B0F1A" />
          <circle cx="38.5" cy="10.5" r="2" fill="#0B0F1A" />
          <path d="M27.5,19 Q32,22.5 36.5,19" fill="none" stroke="#005C14" strokeWidth="1.9" strokeLinecap="round" />
        </svg>
      );
    case 6: // S boba čajem
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <CapyBase />
          <line x1="50" y1="21" x2="48" y2="34" stroke="#FF1E8E" strokeWidth="3.4" strokeLinecap="round" />
          <polygon points="40,34 57,34 55,54 42,54" fill="#FFE169" stroke="#7A3E00" strokeWidth="2.2" strokeLinejoin="round" />
          <ellipse cx="48.5" cy="34" rx="8.5" ry="2.6" fill="#FF4DB8" stroke="#9D174D" strokeWidth="1.8" />
          <circle cx="45.5" cy="50" r="2" fill="#14131A" />
          <circle cx="51" cy="50.5" r="2" fill="#14131A" />
          <circle cx="48.5" cy="46.5" r="2" fill="#14131A" />
        </svg>
      );
    case 7: // S kachničkou
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <CapyBase yOffset={4} />
          <ellipse cx="32" cy="18" rx="10.8" ry="7" fill="#FFE01B" stroke="#8A4B00" strokeWidth="2.3" />
          <circle cx="27" cy="11.5" r="6" fill="#FFE01B" stroke="#8A4B00" strokeWidth="2.3" />
          <polygon points="20.5,11.5 14.5,13.5 20.5,15.5" fill="#FF6B00" />
          <circle cx="25.5" cy="10.5" r="1.6" fill="#14131A" />
        </svg>
      );
    case 8: // Šéfkuchař
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <CapyBase yOffset={5} />
          <path d="M18,21 C13,14 18,7 26,9 C29,4 35,4 38,9 C46,7 51,14 46,21 Z" fill="#FFFFFF" stroke="#475569" strokeWidth="2.3" />
          <rect x="18" y="19" width="28" height="5.5" rx="1.6" fill="#E2E8F0" stroke="#475569" strokeWidth="2" />
        </svg>
      );
    case 9: // Čaroděj
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <CapyBase yOffset={5} />
          <polygon points="14,24 32,3 50,24" fill="#4318FF" stroke="#1E1B4B" strokeWidth="2.3" strokeLinejoin="round" />
          <ellipse cx="32" cy="24" rx="23" ry="4.8" fill="#6C4BFF" stroke="#1E1B4B" strokeWidth="2.2" />
          <polygon points="32,10 34,14.5 38.5,15 35,18 36,22 32,20 28,22 29,18 25.5,15 30,14.5" fill="#FFE01B" />
        </svg>
      );
    case 10: // S jahodou
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <CapyBase yOffset={-2} />
          <path d="M39,38 Q48,34 55,41 Q57,52 47,57 Q37,52 39,38 Z" fill="#FF1E42" stroke="#7A0016" strokeWidth="2.3" />
          <path d="M42,37 L47,32 L52,37" fill="#22E53E" stroke="#006614" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="44" cy="44" r="1.2" fill="#FFE600" />
          <circle cx="50" cy="46" r="1.2" fill="#FFE600" />
          <circle cx="46.5" cy="51" r="1.2" fill="#FFE600" />
        </svg>
      );
    case 11: // Zimní čepice
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <CapyBase yOffset={4} />
          <circle cx="32" cy="8" r="5.5" fill="#FFFFFF" stroke="#007A6C" strokeWidth="2" />
          <path d="M14,24 C14,10 50,10 50,24 Z" fill="#00D9B8" stroke="#00665A" strokeWidth="2.3" />
          <rect x="12" y="21" width="40" height="6.5" rx="3.2" fill="#00A890" stroke="#005248" strokeWidth="2" />
        </svg>
      );
    case 12: // S květinou
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <CapyBase />
          <g transform="translate(47, 18)">
            <circle cx="0" cy="-6.5" r="4.4" fill="#FFFFFF" stroke="#4FA300" strokeWidth="1.6" />
            <circle cx="6.5" cy="0" r="4.4" fill="#FFFFFF" stroke="#4FA300" strokeWidth="1.6" />
            <circle cx="0" cy="6.5" r="4.4" fill="#FFFFFF" stroke="#4FA300" strokeWidth="1.6" />
            <circle cx="-6.5" cy="0" r="4.4" fill="#FFFFFF" stroke="#4FA300" strokeWidth="1.6" />
            <circle cx="0" cy="0" r="4.5" fill="#FFE01B" stroke="#B87B00" strokeWidth="1.6" />
          </g>
        </svg>
      );
    case 13: // Astronaut
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <circle cx="32" cy="33" r="24.5" fill="#CCF7FF" stroke="#0077B6" strokeWidth="2.8" />
          <g transform="translate(32, 34) scale(0.75) translate(-32, -34)">
            <CapyBase />
          </g>
          <path d="M15,19 A21,21 0 0 1 28,11" fill="none" stroke="#FFFFFF" strokeWidth="3.4" strokeLinecap="round" opacity="0.88" />
          <rect x="18" y="51" width="28" height="7" rx="3.5" fill="#FF7A00" stroke="#7C2D00" strokeWidth="2" />
        </svg>
      );
    case 14: // S knihou
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <CapyBase yOffset={-3} />
          <circle cx="22.5" cy="29" r="5.8" fill="none" stroke="#0B0F1A" strokeWidth="2.3" />
          <circle cx="41.5" cy="29" r="5.8" fill="none" stroke="#0B0F1A" strokeWidth="2.3" />
          <line x1="28.3" y1="29" x2="35.7" y2="29" stroke="#0B0F1A" strokeWidth="2.3" />
          <path d="M13,47 Q23,43 32,48 Q41,43 51,47 L51,58 Q41,54 32,59 Q23,54 13,58 Z" fill="#FFFFFF" stroke="#B45309" strokeWidth="2.3" strokeLinejoin="round" />
          <line x1="32" y1="48" x2="32" y2="59" stroke="#B45309" strokeWidth="2" />
        </svg>
      );
    case 15: // Královská
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <CapyBase yOffset={4} />
          <polygon points="18,21 20,8 27,15 32,7 37,15 44,8 46,21" fill="#FFE01B" stroke="#8A4B00" strokeWidth="2.3" strokeLinejoin="round" />
          <circle cx="32" cy="15" r="2.5" fill="#FF1E8E" />
          <circle cx="22.5" cy="17" r="1.8" fill="#00D4FF" />
          <circle cx="41.5" cy="17" r="1.8" fill="#00D4FF" />
        </svg>
      );
    case 16: // V melounu
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <CapyBase yOffset={4} />
          <path d="M12,26 C12,9 52,9 52,26 Z" fill="#00C853" stroke="#005C14" strokeWidth="2.5" />
          <path d="M15,25 C15,13 49,13 49,25 Z" fill="#FF2A55" />
          <path d="M12,26 Q32,20 52,26" fill="none" stroke="#B9FBC0" strokeWidth="2.8" />
          <circle cx="25" cy="19" r="1.5" fill="#14131A" />
          <circle cx="32.5" cy="17" r="1.5" fill="#14131A" />
          <circle cx="40" cy="19" r="1.5" fill="#14131A" />
        </svg>
      );
    case 17: // S motýlkem
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <CapyBase />
          <g transform="translate(32, 34)">
            <ellipse cx="-6.5" cy="-4.5" rx="6" ry="4.4" transform="rotate(-25 -6.5 -4.5)" fill="#C026FF" stroke="#4C0080" strokeWidth="1.7" />
            <ellipse cx="6.5" cy="-4.5" rx="6" ry="4.4" transform="rotate(25 6.5 -4.5)" fill="#C026FF" stroke="#4C0080" strokeWidth="1.7" />
            <ellipse cx="-5" cy="2" rx="4.2" ry="3" fill="#00D4FF" stroke="#005C80" strokeWidth="1.5" />
            <ellipse cx="5" cy="2" rx="4.2" ry="3" fill="#00D4FF" stroke="#005C80" strokeWidth="1.5" />
            <rect x="-1.3" y="-5.5" width="2.6" height="10" rx="1.3" fill="#1E1B4B" />
          </g>
        </svg>
      );
    case 18: // Surfař (NEW!)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          {/* Colorful surfboard behind */}
          <ellipse cx="47" cy="30" rx="8.5" ry="23" transform="rotate(18 47 30)" fill="#00D4FF" stroke="#005C80" strokeWidth="2.4" />
          <path d="M44,12 L48,48" stroke="#FFE01B" strokeWidth="3.5" strokeLinecap="round" />
          <g transform="translate(-5, 3) scale(0.92)">
            <CapyBase />
          </g>
          <path d="M5,52 Q16,46 28,52 Q40,57 59,50 L59,59 L5,59 Z" fill="#0096FF" />
        </svg>
      );
    case 19: // S koblihou (NEW! Pink sprinkled donut inspired by reference)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <CapyBase yOffset={5} />
          {/* Glossy pink frosted donut on head */}
          <ellipse cx="32" cy="17" rx="15" ry="9" fill="#FF8C42" stroke="#7A3E00" strokeWidth="2.2" />
          <ellipse cx="32" cy="15.5" rx="14" ry="7.2" fill="#FF33A8" />
          <ellipse cx="32" cy="15.5" rx="4.5" ry="2.2" fill="#FFF4FA" stroke="#A6005E" strokeWidth="1.4" />
          <circle cx="24" cy="14" r="1.4" fill="#FFE01B" />
          <circle cx="40" cy="14" r="1.4" fill="#00E5FF" />
          <circle cx="32" cy="11" r="1.4" fill="#FFFFFF" />
          <circle cx="27" cy="18.5" r="1.4" fill="#22E53E" />
        </svg>
      );
    case 20: // S pizzou (NEW!)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <CapyBase yOffset={-2} />
          <polygon points="36,39 58,36 47,58" fill="#FFD000" stroke="#9A4600" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M36,39 L58,36" stroke="#D97706" strokeWidth="4.8" strokeLinecap="round" />
          <circle cx="44" cy="45" r="2.6" fill="#FF1E42" />
          <circle cx="51" cy="43" r="2.4" fill="#FF1E42" />
          <circle cx="47" cy="51" r="2.2" fill="#FF1E42" />
        </svg>
      );
    case 21: // V bublinkách (NEW!)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <CapyBase closedEyes yOffset={3} />
          {/* Fluffy soap foam & bubbles */}
          <circle cx="24" cy="16" r="6.5" fill="#FFFFFF" stroke="#00B4FF" strokeWidth="2" />
          <circle cx="33" cy="13" r="7.5" fill="#FFFFFF" stroke="#00B4FF" strokeWidth="2" />
          <circle cx="41" cy="16" r="6" fill="#FFFFFF" stroke="#00B4FF" strokeWidth="2" />
          <circle cx="12" cy="14" r="4" fill="#CCF7FF" stroke="#00B4FF" strokeWidth="1.8" />
          <circle cx="53" cy="11" r="3.2" fill="#CCF7FF" stroke="#00B4FF" strokeWidth="1.6" />
          <circle cx="54" cy="24" r="4.5" fill="#CCF7FF" stroke="#00B4FF" strokeWidth="1.8" />
        </svg>
      );
    case 22: // Pilot (NEW!)
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <CapyBase yOffset={3} />
          {/* Leather aviator helmet & goggles */}
          <path d="M13,27 C13,13 51,13 51,27 L49,23 L15,23 Z" fill="#7C2D12" stroke="#3D1405" strokeWidth="2.3" />
          <circle cx="23" cy="22" r="6" fill="#00E5FF" stroke="#FFE01B" strokeWidth="2.4" />
          <circle cx="41" cy="22" r="6" fill="#00E5FF" stroke="#FFE01B" strokeWidth="2.4" />
          <line x1="29" y1="22" x2="35" y2="22" stroke="#FFE01B" strokeWidth="2.5" />
          <path d="M18,52 Q32,48 53,51" stroke="#FF1E42" strokeWidth="5.5" strokeLinecap="round" />
        </svg>
      );
    case 23: // Dýňová (NEW!)
    default:
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <CapyBase yOffset={5} />
          <ellipse cx="25" cy="17" rx="6.5" ry="8" fill="#FF6B00" stroke="#7A2900" strokeWidth="2" />
          <ellipse cx="39" cy="17" rx="6.5" ry="8" fill="#FF6B00" stroke="#7A2900" strokeWidth="2" />
          <ellipse cx="32" cy="17" rx="6.5" ry="8.5" fill="#FF8C1A" stroke="#7A2900" strokeWidth="2" />
          <path d="M32,9 Q34,4 38,5" fill="none" stroke="#00A832" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      );
  }
};
