import { duration, formatTime } from "../utils.js";

export default function Summary({ summary }) {
  const items = [
    ["First IN", formatTime(summary.firstIn)],
    ["Latest OUT", formatTime(summary.latestOut)],
    ["Recorded", duration(summary.totalRecordedMs)],
    ["Valid", duration(summary.validDurationMs)],
    ["Sessions", summary.sessionCount],
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
      {items.map(([label, value]) => (
        <div key={label} className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            {label}
          </p>
          <p className="mt-1 text-lg font-bold text-slate-900">{value}</p>
        </div>
      ))}
    </div>
  );
}
