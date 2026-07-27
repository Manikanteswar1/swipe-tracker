import { useEffect, useState } from "react";
import { ChevronRight, RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import { duration, formatShortDate, formatTime } from "../utils.js";

export default function History() {
  const [days, setDays] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.history().then(setDays).catch((e) => setError(e.message));
  }, []);

  if (!days) {
    return <div className="flex justify-center py-20 text-slate-500"><RefreshCw className="animate-spin" /></div>;
  }

  return (
    <div>
      <h2 className="text-2xl font-black">History</h2>
      <p className="mt-1 text-sm text-slate-500">Previous office swipe records, newest first.</p>

      {error && <p className="mt-4 rounded-xl bg-rose-50 p-3 text-rose-700">{error}</p>}

      <div className="mt-5 space-y-3">
        {days.map((day) => (
          <Link
            key={day.date}
            to={`/history/${day.date}`}
            className="block rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-slate-300"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-black">{formatShortDate(day.date)}</h3>
              <ChevronRight size={19} className="text-slate-400" />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm sm:grid-cols-5">
              <div><p className="text-slate-400">First IN</p><p className="font-bold">{formatTime(day.summary.firstIn)}</p></div>
              <div><p className="text-slate-400">Last OUT</p><p className="font-bold">{formatTime(day.summary.latestOut)}</p></div>
              <div><p className="text-slate-400">Recorded</p><p className="font-bold">{duration(day.summary.totalRecordedMs)}</p></div>
              <div><p className="text-slate-400">Valid</p><p className="font-bold">{duration(day.summary.validDurationMs)}</p></div>
              <div><p className="text-slate-400">Sessions</p><p className="font-bold">{day.summary.sessionCount}</p></div>
            </div>
          </Link>
        ))}
        {!days.length && <p className="rounded-2xl border border-dashed p-8 text-center text-slate-500">No history yet.</p>}
      </div>
    </div>
  );
}
