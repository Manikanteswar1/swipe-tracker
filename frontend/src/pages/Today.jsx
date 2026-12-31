import { useEffect, useMemo, useState } from "react";
import { LogIn, LogOut, RefreshCw } from "lucide-react";
import { api } from "../api.js";
import Summary from "../components/Summary.jsx";
import SwipeList from "../components/SwipeList.jsx";
import { clock, formatFullDate, formatTime } from "../utils.js";

export default function Today() {
  const [data, setData] = useState(null);
  const [config, setConfig] = useState(null);
  const [now, setNow] = useState(Date.now());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      setError("");
      const [today, cfg] = await Promise.all([api.today(), api.config()]);
      setData(today);
      setConfig(cfg);
    } catch (e) {
      setError(e.message);
    }
  };

  useEffect(() => {
    load();
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const currentSession = useMemo(
    () => data?.sessions?.find((s) => !s.out) || null,
    [data]
  );

  async function swipeIn() {
    setBusy(true);
    try {
      setData(await api.swipeIn());
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function swipeOut(confirmShort = false) {
    setBusy(true);
    try {
      setData(await api.swipeOut(confirmShort));
    } catch (e) {
      if (e.code === "SHORT_SESSION_CONFIRMATION_REQUIRED") {
        if (window.confirm(e.message)) {
          setBusy(false);
          return swipeOut(true);
        }
      } else {
        setError(e.message);
      }
    } finally {
      setBusy(false);
    }
  }

  if (!data || !config) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-slate-500">
        <RefreshCw className="mr-2 animate-spin" size={18} /> Loading…
      </div>
    );
  }

  const elapsed = currentSession
    ? now - new Date(currentSession.in.timestamp).getTime()
    : 0;

  const timerColor =
    elapsed < config.minimumSessionMs
      ? "text-rose-600"
      : elapsed < config.nextInWindowMs
      ? "text-blue-600"
      : "text-emerald-600";

  const timerText =
    elapsed < config.minimumSessionMs
      ? "Minimum 40 minutes not completed"
      : elapsed < config.nextInWindowMs
      ? "40 minutes completed"
      : "6 hours completed";

  const lastSwipe = data.state.lastSwipe;
  // const deadlineMs = data.state.nextInDeadline
  //   ? new Date(data.state.nextInDeadline).getTime()
  //   : null;
  // const remaining = deadlineMs ? deadlineMs - now : null;
  // const expired = remaining != null && remaining < 0;

  async function endDay() {
  const confirmed = window.confirm(
    "Are you sure you want to end today's workday?"
  );

  if (!confirmed) return;

  setBusy(true);

  try {
    setError("");
    setData(await api.endDay());
  } catch (e) {
    setError(e.message);
  } finally {
    setBusy(false);
  }
}

  return (
    <div className="space-y-5">
      <section>
        <p className="text-sm font-semibold text-slate-500">{formatFullDate(data.date)}</p>
        <div className="mt-1 flex items-center gap-2">
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              data.state.currentStatus === "Inside Office"
                ? "bg-emerald-500"
                : data.state.currentStatus === "OUT Time Expired"
                ? "bg-rose-500"
                : "bg-slate-400"
            }`}
          />
          <h2 className="text-2xl font-black tracking-tight text-slate-900">
            {data.state.currentStatus}
          </h2>
        </div>
        {config.fastTimers && (
          <p className="mt-2 inline-block rounded-lg bg-amber-100 px-2 py-1 text-xs font-bold text-amber-800">
            Development fast timers enabled
          </p>
        )}
      </section>

      {error && (
        <div className="rounded-xl bg-rose-50 p-3 text-sm font-medium text-rose-700">{error}</div>
      )}

      <section className="grid grid-cols-2 gap-3">
        <button
          onClick={swipeIn}
          disabled={!data.state.canSwipeIn || busy}
          className="flex min-h-24 flex-col items-center justify-center rounded-2xl bg-emerald-600 px-4 py-5 font-black text-white shadow-lg shadow-emerald-600/15 transition active:scale-[.98] disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none"
        >
          <LogIn size={26} />
          <span className="mt-2">SWIPE IN</span>
        </button>
        <button
          onClick={() => swipeOut(false)}
          disabled={!data.state.canSwipeOut || busy}
          className="flex min-h-24 flex-col items-center justify-center rounded-2xl bg-slate-900 px-4 py-5 font-black text-white shadow-lg shadow-slate-900/15 transition active:scale-[.98] disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none"
        >
          <LogOut size={26} />
          <span className="mt-2">SWIPE OUT</span>
        </button>
        {data.state.lastSwipe?.type === "OUT" &&
  !data.state.manuallyEnded && (
    <button
      onClick={endDay}
      disabled={busy}
      className="w-full rounded-2xl border-2 border-slate-300 bg-white px-4 py-4 font-black text-slate-700 transition hover:bg-slate-50 active:scale-[.99] disabled:opacity-50"
    >
      END DAY
    </button>
  )}
      </section>

      {currentSession && (
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-400">
            Current Session
          </p>
          <div className="mt-3 flex items-end justify-between">
            <div>
              <h3 className="text-xl font-black">IN {currentSession.sequence}</h3>
              <p className="text-sm text-slate-500">
                Started: {formatTime(currentSession.in.timestamp)}
              </p>
            </div>
          </div>
          <p className={`mt-5 font-mono text-4xl font-black tracking-tight sm:text-5xl ${timerColor}`}>
            {clock(elapsed)}
          </p>
          <p className={`mt-2 text-sm font-bold ${timerColor}`}>{timerText}</p>
          {currentSession.status === "Excluded" && (
            <p className="mt-3 rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-700">
              Excluded from valid duration. {currentSession.reason}
            </p>
          )}
        </section>
      )}

      {data.state.manuallyEnded && (
  <section className="rounded-3xl border border-emerald-200 bg-emerald-50 p-5">
    <p className="text-xs font-black uppercase tracking-[0.18em] text-emerald-600">
      Workday Completed
    </p>

    <h3 className="mt-2 text-2xl font-black text-emerald-700">
      You're done for today
    </h3>

    <p className="mt-2 text-sm text-emerald-700">
      The OUT countdown has been stopped.
    </p>
  </section>
)}

      {!currentSession &&
  lastSwipe?.type === "OUT" &&
  !data.state.manuallyEnded && (
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-400">
            Next Swipe IN
          </p>
          <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-slate-400">Last OUT</p>
              <p className="font-bold">{formatTime(lastSwipe.timestamp)}</p>
            </div>
            <div>
              <p className="text-slate-400">Deadline</p>
              <p className="font-bold">{formatTime(data.state.nextInDeadline)}</p>
            </div>
          </div>

          {data.state.exclusionStarted ? (
            <>
              <p className="mt-5 font-mono text-4xl font-black text-rose-600">00:00:00</p>
              <p className="mt-2 font-black text-rose-600">OUT TIME EXPIRED FOR THIS DAY</p>
              <p className="mt-1 text-sm text-slate-500">
                You can still record later swipes, but subsequent sessions are excluded.
              </p>
            </>
          ) : (
            <>
              <p className="mt-5 font-mono text-4xl font-black text-emerald-600">
                {/* {clock(remaining)} */}
              </p>
              <p className="mt-2 font-bold text-emerald-600">Next Swipe IN window active</p>
            </>
          )}
        </section>
      )}

      <section>
        <h3 className="mb-3 text-lg font-black">Today's Summary</h3>
        <Summary summary={data.summary} />
      </section>

      <section>
        <h3 className="mb-3 text-lg font-black">Today's Swipes</h3>
        <SwipeList sessions={data.sessions} />
      </section>
    </div>
  );
}
