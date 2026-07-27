import express from "express";
import Day from "../models/Day.js";
import { LIMITS } from "../config.js";
import { calculateDay } from "../utils/calculate.js";
import { getKolkataDateKey } from "../utils/time.js";
import { requireAdmin } from "../middleware/auth.js";
const router = express.Router();
router.use(requireAdmin);
async function getOrCreateToday() {
  const date = getKolkataDateKey();
  let day = await Day.findOne({ date });
  if (!day) day = await Day.create({ date, swipes: [] });
  return day;
}

function resequence(day) {
  day.swipes.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
  let sequence = 0;
  let expected = "IN";

  for (const swipe of day.swipes) {
    if (swipe.type === "IN") {
      if (expected !== "IN") {
        throw new Error("Edited records would create consecutive IN swipes.");
      }
      sequence += 1;
      swipe.sequence = sequence;
      expected = "OUT";
    } else {
      if (expected !== "OUT") {
        throw new Error("Edited records would create consecutive OUT swipes.");
      }
      swipe.sequence = sequence;
      expected = "IN";
    }
  }
}

router.get("/config", (req, res) => {
  res.json({
    fastTimers: LIMITS.fastTimers,
    minimumSessionMs: LIMITS.minimumSessionMs,
    nextInWindowMs: LIMITS.nextInWindowMs,
  });
});

router.get("/today", async (req, res, next) => {
  try {
    const day = await getOrCreateToday();
    res.json(calculateDay(day));
  } catch (err) {
    next(err);
  }
});

router.post("/in", async (req, res, next) => {
  try {
    const day = await getOrCreateToday();
    if (day.manuallyEnded) {
  return res.status(400).json({
    message: "Workday has already been completed for today.",
  });
}
    const last = [...day.swipes].sort(
      (a, b) => new Date(a.timestamp) - new Date(b.timestamp)
    ).at(-1);

    if (last?.type === "IN") {
      return res.status(400).json({ message: "You are already swiped IN." });
    }

    const sequence = last ? last.sequence + 1 : 1;
    day.swipes.push({ type: "IN", timestamp: new Date(), sequence });
    await day.save();

    res.status(201).json(calculateDay(day));
  } catch (err) {
    next(err);
  }
});

router.post("/out", async (req, res, next) => {
  try {
    const day = await getOrCreateToday();
    const ordered = [...day.swipes].sort(
      (a, b) => new Date(a.timestamp) - new Date(b.timestamp)
    );
    const last = ordered.at(-1);

    if (!last || last.type !== "IN") {
      return res.status(400).json({ message: "Swipe IN before swiping OUT." });
    }

    const now = new Date();
    const elapsed = now - new Date(last.timestamp);

    if (elapsed < LIMITS.minimumSessionMs && req.body?.confirmShort !== true) {
      return res.status(409).json({
        code: "SHORT_SESSION_CONFIRMATION_REQUIRED",
        message:
          "40 minutes have not been completed. Do you still want to Swipe Out?",
      });
    }

    day.swipes.push({
      type: "OUT",
      timestamp: now,
      sequence: last.sequence,
    });
    await day.save();

    res.status(201).json(calculateDay(day));
  } catch (err) {
    next(err);
  }
});

router.post("/end-day", async (req, res, next) => {
  try {
    const day = await getOrCreateToday();

    const ordered = [...day.swipes].sort(
      (a, b) => new Date(a.timestamp) - new Date(b.timestamp)
    );

    const last = ordered.at(-1);

    if (!last) {
      return res.status(400).json({
        message: "No swipes recorded today.",
      });
    }

    if (last.type === "IN") {
      return res.status(400).json({
        message: "Swipe OUT before ending the day.",
      });
    }

    if (day.manuallyEnded) {
      return res.status(400).json({
        message: "Workday has already been completed.",
      });
    }

    day.manuallyEnded = true;
    day.endedAt = new Date();

    await day.save();

    res.json(calculateDay(day));
  } catch (err) {
    next(err);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const { timestamp } = req.body;
    const parsed = new Date(timestamp);

    if (!timestamp || Number.isNaN(parsed.getTime())) {
      return res.status(400).json({ message: "A valid timestamp is required." });
    }

    const day = await Day.findOne({ "swipes._id": req.params.id });
    if (!day) return res.status(404).json({ message: "Swipe not found." });

    const swipe = day.swipes.id(req.params.id);
    swipe.timestamp = parsed;

    const newDateKey = getKolkataDateKey(parsed);
    if (newDateKey !== day.date) {
      return res.status(400).json({
        message:
          "For simplicity, edits must stay on the same Asia/Kolkata calendar day.",
      });
    }

    try {
      resequence(day);
    } catch (e) {
      return res.status(400).json({ message: e.message });
    }

    await day.save();
    res.json(calculateDay(day));
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const day = await Day.findOne({ "swipes._id": req.params.id });
    if (!day) return res.status(404).json({ message: "Swipe not found." });

    day.swipes.pull({ _id: req.params.id });

    try {
      resequence(day);
    } catch (e) {
      return res.status(400).json({
        message:
          "Deleting only this swipe would break the IN/OUT sequence. Delete or edit the related swipe first.",
      });
    }

    await day.save();
    res.json(calculateDay(day));
  } catch (err) {
    next(err);
  }
});

export default router;
