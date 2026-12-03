const setting = window.matchMedia("(prefers-reduced-motion: reduce)");

/** The one place that reads the reduced-motion setting. Read on every call, so a change applies without a reload. */
export const reducedMotion = (): boolean => setting.matches;
