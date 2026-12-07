/**
 * Safe haptic feedback wrapper using the Vibration API.
 * Gracefully no-ops on iOS Safari and desktop browsers without throwing.
 */
function triggerVibrate(pattern: number | number[]): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch {
    // Safe fallback for restricted browsers
  }
}

export const haptics = {
  tap: () => triggerVibrate(15),
  match: () => triggerVibrate([20, 30, 20]),
  error: () => triggerVibrate(50),
  shuffle: () => triggerVibrate([15, 25, 15]),
  win: () => triggerVibrate([30, 40, 30, 40, 80]),
};
