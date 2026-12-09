import React, { useState } from 'react';

interface EmojiIconProps {
  symbol: string;
  size?: string;
  className?: string;
  dimmed?: boolean;
}

/**
 * Maps every UI emoji symbol to its locally bundled authentic Apple iOS Color Emoji 64x64 PNG
 * (in /public/assets/emoji/*.png), so real Apple Emojis render identically on Windows, Android,
 * Linux, macOS, and iOS — even 100% offline in PWA mode!
 */
const APPLE_EMOJI_MAP: Record<string, string> = {
  '⭐': 'star',
  '🪙': 'coin',
  '🔥': 'fire',
  '🔊': 'volume-on',
  '🔇': 'volume-off',
  '🔈': 'volume-low',
  '⚙️': 'gear',
  '🎁': 'gift',
  '✅': 'check',
  '▶️': 'play',
  '🔄': 'refresh',
  '🗺️': 'map',
  '💡': 'bulb',
  '🔀': 'shuffle',
  '🎨': 'palette',
  '⏸️': 'pause',
  '✖️': 'close',
  '🏠': 'home',
  '➡️': 'arrow-right',
  '⏰': 'alarm',
  '🏆': 'trophy',
  '👑': 'crown',
  '🔒': 'lock',
  '🎉': 'party',
  '🍪': 'cookie',
  '📳': 'vibrate',
  '🎯': 'target',
  '✨': 'sparkles',
  '🗑️': 'trash',
  '⚠️': 'warning',
  '📲': 'install',
  '📱': 'phone',
  '📡': 'antenna',
  '📌': 'pin',
  '⬇️': 'down',
  '⬆️': 'up',
  '⬅️': 'left',
  '↕️': 'updown',
  '↔️': 'leftright',
  '🧲': 'magnet',
  '❄️': 'snowflake',
  '📅': 'calendar',
  '⚡': 'zap',
  '💎': 'gem',
  '🌟': 'glowing-star',
  '🚀': 'rocket',
  '🧩': 'puzzle',
  '🏰': 'castle',
  '❤️': 'heart',
  '⏳': 'hourglass',
  '🏝️': 'island',
  '🦋': 'butterfly',
};

const SIZE_TO_DIM: Record<string, string> = {
  'text-[10px]': 'h-[11px] w-[11px]',
  'text-[11px]': 'h-3 w-3',
  'text-xs': 'h-3.5 w-3.5',
  'text-sm': 'h-4 w-4',
  'text-base': 'h-[18px] w-[18px]',
  'text-lg': 'h-5 w-5',
  'text-xl': 'h-6 w-6',
  'text-2xl': 'h-7 w-7',
  'text-3xl': 'h-8 w-8',
  'text-4xl': 'h-10 w-10',
  'text-5xl': 'h-12 w-12',
};

/**
 * Renders genuine Apple Color Emoji PNG artwork (from Apple's official iOS emoji set)
 * with subtle glossy drop-shadow and automatic fallback.
 */
export const EmojiIcon: React.FC<EmojiIconProps> = ({
  symbol,
  size = 'text-lg',
  className = '',
  dimmed = false,
}) => {
  const [failed, setFailed] = useState(false);
  const slug = APPLE_EMOJI_MAP[symbol];
  const dimClass = SIZE_TO_DIM[size] ?? 'h-5 w-5';

  if (slug && !failed) {
    return (
      <img
        src={`/assets/emoji/${slug}.png`}
        alt=""
        aria-hidden="true"
        draggable={false}
        decoding="async"
        onError={() => setFailed(true)}
        className={`inline-block shrink-0 select-none object-contain pointer-events-none drop-shadow-[0_1.5px_2px_rgba(0,0,0,0.34)] ${dimClass} ${
          dimmed ? 'opacity-28 grayscale' : ''
        } ${className}`}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`emoji-icon shrink-0 select-none ${size} ${
        dimmed ? 'opacity-28 grayscale' : ''
      } ${className}`}
    >
      {symbol}
    </span>
  );
};
