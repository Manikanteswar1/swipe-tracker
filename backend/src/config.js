export const TIME_ZONE = "Asia/Kolkata";

const fastTimers =
  process.env.NODE_ENV !== "production" &&
  String(process.env.DEV_FAST_TIMERS).toLowerCase() === "true";

export const LIMITS = {
  fastTimers,
  minimumSessionMs: fastTimers ? 40 * 1000 : 40 * 60 * 1000,
  nextInWindowMs: fastTimers ? 3.5 * 60 * 1000 : 3.5 * 60 * 60 * 1000,
};
