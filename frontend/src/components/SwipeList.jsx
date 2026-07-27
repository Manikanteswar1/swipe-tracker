import { Pencil, Trash2 } from "lucide-react";
import { duration, formatTime } from "../utils.js";

function badge(status) {
  if (status === "Valid") return "bg-emerald-50 text-emerald-700";
  if (status === "Excluded") return "bg-rose-50 text-rose-700";
  if (status === "Below 40 minutes") return "bg-amber-50 text-amber-700";
  return "bg-slate-100 text-slate-600";
}

export default function SwipeList({ sessions, editable = false, onEdit, onDelete }) {
  if (!sessions.length) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
        No swipes recorded yet.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {sessions.map((s) => (
        <div key={s.sequence} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${badge(s.status)}`}>
                {s.status}
              </span>
              <h3 className="mt-3 font-bold text-slate-900">Session {s.sequence}</h3>
            </div>
            {s.durationMs != null && (
              <div className="text-right">
                <p className="text-xs text-slate-400">Duration</p>
                <p className="font-bold">{duration(s.durationMs)}</p>
              </div>
            )}
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {[s.in, s.out].filter(Boolean).map((swipe) => (
              <div key={swipe.id} className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
                <div>
                  <p className="text-xs font-bold text-slate-400">
                    {swipe.type} {swipe.sequence}
                  </p>
                  <p className="font-semibold text-slate-900">{formatTime(swipe.timestamp)}</p>
                </div>
                {editable && (
                  <div className="flex gap-1">
                    <button
                      onClick={() => onEdit(swipe)}
                      className="rounded-lg p-2 text-slate-500 hover:bg-white hover:text-slate-900"
                      title="Edit"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      onClick={() => onDelete(swipe)}
                      className="rounded-lg p-2 text-slate-500 hover:bg-white hover:text-rose-600"
                      title="Delete"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {s.reason && <p className="mt-3 text-sm text-slate-500">{s.reason}</p>}
        </div>
      ))}
    </div>
  );
}
