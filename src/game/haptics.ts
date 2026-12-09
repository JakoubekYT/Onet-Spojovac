/**
 * Safe haptic feedback wrapper using the Vibration API with user toggle support.
 * Gracefully no-ops on iOS Safari and desktop browsers without throwing.
 */
let hapticsEnabled = true;

function triggerVibrate(pattern: number | number[]): void {
  if (!hapticsEnabled) return;
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch {
    // Safe fallback for restricted browsers
  }
}

export const haptics = {
  setEnabled: (enabled: boolean) => {
    hapticsEnabled = enabled;
  },
  isEnabled: () => hapticsEnabled,
  tap: () => triggerVibrate(14),
  match: () => triggerVibrate([18, 26, 18]),
  error: () => triggerVibrate(48),
  shuffle: () => triggerVibrate([14, 22, 14]),
  win: () => triggerVibrate([28, 36, 28, 36, 75]),
};
