// Utility for Device Haptic Feedback using the Web Vibration API

type HapticPattern = "subtle" | "light" | "medium" | "heavy" | "double" | "success" | "warning";

let hapticEnabled = true;
const listeners = new Set<(pattern: HapticPattern, isVibrated: boolean) => void>();

/**
 * Check if the Vibration API is supported on the current device / browser
 */
export const isHapticSupported = (): boolean => {
  return typeof window !== "undefined" && typeof navigator !== "undefined" && "vibrate" in navigator;
};

/**
 * Enable or disable haptic feedback globally
 */
export const setHapticEnabled = (enabled: boolean): void => {
  hapticEnabled = enabled;
};

export const getHapticEnabled = (): boolean => {
  return hapticEnabled;
};

/**
 * Register a listener to receive notification when a haptic trigger occurs (for visual HUD feedback)
 */
export const onHapticTrigger = (callback: (pattern: HapticPattern, isVibrated: boolean) => void) => {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
};

/**
 * Triggers device vibration feedback according to specified pattern.
 * Fallbacks gracefully if Vibration API is unsupported or disabled by user.
 */
export const triggerHaptic = (pattern: HapticPattern = "subtle"): boolean => {
  if (!hapticEnabled) {
    listeners.forEach((cb) => cb(pattern, false));
    return false;
  }

  let vibrationMs: number | number[] = 10;

  switch (pattern) {
    case "subtle":
      vibrationMs = 10;
      break;
    case "light":
      vibrationMs = 15;
      break;
    case "medium":
      vibrationMs = 30;
      break;
    case "heavy":
      vibrationMs = 50;
      break;
    case "double":
      vibrationMs = [12, 25, 12];
      break;
    case "success":
      vibrationMs = [15, 35, 25];
      break;
    case "warning":
      vibrationMs = [30, 40, 30, 40, 30];
      break;
  }

  let didVibrate = false;
  if (isHapticSupported()) {
    try {
      didVibrate = navigator.vibrate(vibrationMs);
    } catch (e) {
      // Ignore vibration errors (e.g. security block or focus lost)
      didVibrate = false;
    }
  }

  listeners.forEach((cb) => cb(pattern, didVibrate));
  return didVibrate;
};

/**
 * Helper specifically for hovering over 3D components or UI controls
 */
export const trigger3DHoverHaptic = () => {
  return triggerHaptic("subtle");
};

/**
 * Helper specifically for clicking or selecting 3D components or UI controls
 */
export const trigger3DSelectHaptic = () => {
  return triggerHaptic("medium");
};
