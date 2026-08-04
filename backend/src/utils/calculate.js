import { LIMITS } from "../config.js";
import { getKolkataDateKey } from "./time.js";

export function calculateDay(day) {
  const swipes = [...(day?.swipes || [])]
    .map((s) => ({
      id: String(s._id),
      type: s.type,
      timestamp: new Date(s.timestamp),
      sequence: s.sequence,
    }))
    .sort((a, b) => a.timestamp - b.timestamp);

  let exclusionStarted = day.manuallyEnded === true;
  let previousOut = null;
  let totalRecordedMs = 0;
  let validDurationMs = 0;
  let firstIn = null;
  let latestOut = null;
  const sessions = [];
  let openSession = null;

  for (const swipe of swipes) {
    if (swipe.type === "IN") {
      if (!firstIn) firstIn = swipe.timestamp;

      let excluded = exclusionStarted;
      let exclusionReason = exclusionStarted
        ? "A previous OUT → IN gap exceeded the allowed window."
        : null;

      const currentDayKey = day.date;
      const sameCalendarDay =
        previousOut &&
        getKolkataDateKey(previousOut.timestamp) === currentDayKey &&
        getKolkataDateKey(swipe.timestamp) === currentDayKey;

      if (!excluded && previousOut && sameCalendarDay) {
        const gap = swipe.timestamp - previousOut.timestamp;
        if (gap > LIMITS.nextInWindowMs) {
          exclusionStarted = true;
          excluded = true;
          exclusionReason = "Previous OUT → IN gap exceeded 3h30m.";
        }
      } else if (previousOut && !sameCalendarDay) {
        previousOut = null;
      }

      openSession = {
        sequence: swipe.sequence,
        in: swipe,
        out: null,
        durationMs: null,
        status: excluded ? "Excluded" : "Open",
        reason: exclusionReason,
      };
      sessions.push(openSession);
    } else {
      latestOut = swipe.timestamp;
      previousOut = swipe;

      if (openSession && !openSession.out) {
        openSession.out = swipe;
        openSession.durationMs = Math.max(
          0,
          swipe.timestamp - openSession.in.timestamp,
        );
        totalRecordedMs += openSession.durationMs;

        if (openSession.status === "Excluded") {
          // Keep excluded.
        } else if (openSession.durationMs < LIMITS.minimumSessionMs) {
          openSession.status = "Below 40 minutes";
          openSession.reason =
            "Session duration was below the minimum 40 minutes.";
        } else {
          openSession.status = "Valid";
          validDurationMs += openSession.durationMs;
        }
        openSession = null;
      }
    }
  }

  if (openSession && !openSession.out && openSession.status !== "Excluded") {
    openSession.status = "Incomplete Session";
    openSession.reason = "Swipe IN has no matching Swipe OUT yet.";
  }

  const lastSwipe = swipes.at(-1) || null;
  let currentStatus = "Outside Office";
  let nextInDeadline = null;
  let outWindowExpired = false;

  if (day.manuallyEnded) {
    currentStatus = "Workday Completed";
    nextInDeadline = null;
    outWindowExpired = false;
  } else if (lastSwipe?.type === "IN") {
    currentStatus = "Inside Office";
  } else if (lastSwipe?.type === "OUT") {
    nextInDeadline = new Date(
      lastSwipe.timestamp.getTime() + LIMITS.nextInWindowMs,
    );

    outWindowExpired = Date.now() > nextInDeadline.getTime();

    currentStatus =
      exclusionStarted || outWindowExpired
        ? "OUT Time Expired"
        : "Outside Office";
  }

  return {
    date: day.date,
    swipes,
    sessions,
    summary: {
      firstIn,
      latestOut,
      totalRecordedMs,
      validDurationMs,
      sessionCount: sessions.length,
    },
    state: {
      currentStatus,
      canSwipeIn: lastSwipe?.type !== "IN",
      canSwipeOut: lastSwipe?.type === "IN",
      lastSwipe,
      nextInDeadline,
      outWindowExpired,
      exclusionStarted,
      manuallyEnded: day.manuallyEnded || false,
      endedAt: day.endedAt || null,
    },
  };
}
