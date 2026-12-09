import React from 'react';
import type { GravityMode } from '../game/types';
import { EmojiIcon } from './EmojiIcon';

interface GravityIconProps {
  mode: GravityMode;
  className?: string;
}

const GRAVITY_EMOJI: Record<GravityMode, string> = {
  STATIC: '📌',
  DOWN: '⬇️',
  UP: '⬆️',
  LEFT: '⬅️',
  RIGHT: '➡️',
  SPLIT_VERTICAL: '↕️',
  PULL_CENTER_V: '🧲',
  PULL_CENTER_H: '↔️',
};

export const GravityIcon: React.FC<GravityIconProps> = ({ mode, className = 'text-sm' }) => (
  <EmojiIcon symbol={GRAVITY_EMOJI[mode]} size={className} />
);
