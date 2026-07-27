import mongoose from "mongoose";

const swipeSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["IN", "OUT"], required: true },
    timestamp: { type: Date, required: true },
    sequence: { type: Number, required: true },
  },
  { _id: true }
);

// const daySchema = new mongoose.Schema(
//   {
//     date: { type: String, required: true, unique: true, index: true },
//     swipes: { type: [swipeSchema], default: [] },
//   },
//   { timestamps: true }
// );

const daySchema = new mongoose.Schema(
  {
    date: { type: String, required: true, unique: true, index: true },

    swipes: {
      type: [swipeSchema],
      default: [],
    },

    manuallyEnded: {
      type: Boolean,
      default: false,
    },

    endedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);
export default mongoose.model("Day", daySchema);
