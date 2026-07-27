import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api.js";
import Summary from "../components/Summary.jsx";
import SwipeList from "../components/SwipeList.jsx";
import { formatFullDate, kolkataLocalToIso, toDatetimeLocal } from "../utils.js";

export default function DayDetails() {
  const { date } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const load = () => api.day(date).then(setData).catch((e) => setError(e.message));

  useEffect(() => {
    load();
  }, [date]);

  async function editSwipe(swipe) {
    const next = window.prompt(
      `Edit ${swipe.type} ${swipe.sequence} time (Asia/Kolkata):`,
      toDatetimeLocal(swipe.timestamp)
    );
    if (!next) return;

    try {
      const iso = kolkataLocalToIso(next);
      setData(await api.edit(swipe.id, iso));
    } catch (e) {
      window.alert(e.message);
    }
  }

  async function deleteSwipe(swipe) {
    if (!window.confirm(`Delete ${swipe.type} ${swipe.sequence}? This cannot be undone.`)) return;
    try {
      setData(await api.remove(swipe.id));
    } catch (e) {
      window.alert(e.message);
    }
  }

  if (error) return <p className="rounded-xl bg-rose-50 p-4 text-rose-700">{error}</p>;
  if (!data) return <p className="py-20 text-center text-slate-500">Loading…</p>;

  return (
    <div className="space-y-5">
      <div>
        <Link to="/history" className="inline-flex items-center gap-1 text-sm font-bold text-slate-500 hover:text-slate-900">
          <ArrowLeft size={16} /> History
        </Link>
        <h2 className="mt-3 text-2xl font-black">{formatFullDate(data.date)}</h2>
      </div>

      <Summary summary={data.summary} />

      <section>
        <div className="mb-3">
          <h3 className="text-lg font-black">Swipe Details</h3>
          <p className="text-sm text-slate-500">
            Edit or delete incorrect records. The complete day is recalculated after every change.
          </p>
        </div>
        <SwipeList
          sessions={data.sessions}
          editable
          onEdit={editSwipe}
          onDelete={deleteSwipe}
        />
      </section>
    </div>
  );
}
