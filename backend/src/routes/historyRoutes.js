import express from "express";
import Day from "../models/Day.js";
import { calculateDay } from "../utils/calculate.js";
import { isValidDateKey } from "../utils/time.js";
import { requireAdmin } from "../middleware/auth.js";
const router = express.Router();
router.use(requireAdmin);
router.get("/", async (req, res, next) => {
  try {
    const days = await Day.find({ "swipes.0": { $exists: true } })
      .sort({ date: -1 })
      .lean();

    res.json(
      days.map((day) => {
        const calc = calculateDay(day);
        return {
          date: calc.date,
          summary: calc.summary,
          state: calc.state,
        };
      })
    );
  } catch (err) {
    next(err);
  }
});

router.get("/:date", async (req, res, next) => {
  try {
    if (!isValidDateKey(req.params.date)) {
      return res.status(400).json({ message: "Invalid date." });
    }

    const day = await Day.findOne({ date: req.params.date });
    if (!day) return res.status(404).json({ message: "No records for this day." });

    res.json(calculateDay(day));
  } catch (err) {
    next(err);
  }
});

export default router;
