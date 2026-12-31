
import { LIMITS } from "../config.js";

export function calculateDay(day) {
  const swipes = [...(day?.swipes || [])]
    .map((s) => ({
      id: String(s._id),
      type: s.type,
      timestamp: new Date(s.timestamp),
      sequence: s.sequence,
    }))
    .sort((a, b) => a.timestamp - b.timestamp);

  let totalRecordedMs = 0;
  let validDurationMs = 0;
  let firstIn = null;
  let latestOut = null;

  const sessions = [];
  let openSession = null;

  for (const swipe of swipes) {
    if (swipe.type === "IN") {
      if (!firstIn) firstIn = swipe.timestamp;

      openSession = {
        sequence: swipe.sequence,
        in: swipe,
        out: null,
        durationMs: null,
        status: "Open",
        reason: null,
      };

      sessions.push(openSession);
    } else if (swipe.type === "OUT") {
      latestOut = swipe.timestamp;

      if (openSession && !openSession.out) {
        openSession.out = swipe;

        openSession.durationMs = Math.max(
          0,
          swipe.timestamp - openSession.in.timestamp
        );

        totalRecordedMs += openSession.durationMs;

        if (openSession.durationMs < LIMITS.minimumSessionMs) {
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

  if (openSession && !openSession.out) {
    openSession.status = "Incomplete Session";
    openSession.reason =
      "Swipe IN has no matching Swipe OUT yet.";
  }

  const lastSwipe = swipes.at(-1) || null;

  let currentStatus = "Outside Office";

  if (day.manuallyEnded) {
    currentStatus = "Workday Completed";
  } else if (lastSwipe?.type === "IN") {
    currentStatus = "Inside Office";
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
      canSwipeIn: !day.manuallyEnded && lastSwipe?.type !== "IN",
      canSwipeOut: !day.manuallyEnded && lastSwipe?.type === "IN",
      lastSwipe,
      exclusionStarted: false,
      manuallyEnded: day.manuallyEnded || false,
      endedAt: day.endedAt || null,
    },
  };
}
