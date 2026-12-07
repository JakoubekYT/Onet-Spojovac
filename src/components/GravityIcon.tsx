import React from 'react';
import type { GravityMode } from '../game/types';

interface GravityIconProps {
  mode: GravityMode;
  className?: string;
}

/**
 * Custom crisp SVG direction indicator for all 8 gravity/shift modes.
 */
export const GravityIcon: React.FC<GravityIconProps> = ({ mode, className = 'w-4 h-4' }) => {
  switch (mode) {
    case 'STATIC':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="5" y="5" width="14" height="14" rx="3" stroke="currentColor" strokeWidth="2.2" />
          <circle cx="12" cy="12" r="2.5" fill="currentColor" />
        </svg>
      );
    case 'DOWN':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 4v14m0 0l-5-5m5 5l5-5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M5 20h14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'UP':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M5 4h14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M12 20V6m0 0l-5 5m5-5l5 5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'LEFT':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M4 5v14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M20 12H6m0 0l5-5m-5 5l5 5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'RIGHT':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M20 5v14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M4 12h14m0 0l-5-5m5 5l-5 5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'SPLIT_VERTICAL':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 10V3m0 0l-4 4m4-4l4 4" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M12 14v7m0 0l-4-4m4 4l4-4" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'PULL_CENTER_V':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 3v7m0 0l-4-4m4 4l4-4" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M12 21v-7m0 0l-4 4m4-4l4 4" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M5 12h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeDasharray="2 3" />
        </svg>
      );
    case 'PULL_CENTER_H':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M3 12h7m0 0l-4-4m4 4l-4 4" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M21 12h-7m0 0l4-4m-4 4l4 4" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M12 5v14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeDasharray="2 3" />
        </svg>
      );
  }
};
