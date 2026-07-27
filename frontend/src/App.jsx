import { NavLink, Route, Routes } from "react-router-dom";
import { Clock3, History as HistoryIcon } from "lucide-react";
import Today from "./pages/Today.jsx";
import History from "./pages/History.jsx";
import DayDetails from "./pages/DayDetails.jsx";

export default function App() {
  const navClass = ({ isActive }) =>
    `flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
      isActive ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"
    }`;

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">
              Personal
            </p>
            <h1 className="font-bold text-slate-900">Office Swipe Tracker</h1>
          </div>
          <nav className="flex gap-1">
            <NavLink to="/" end className={navClass}>
              <Clock3 size={17} /> Today
            </NavLink>
            <NavLink to="/history" className={navClass}>
              <HistoryIcon size={17} /> History
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-5 sm:py-8">
        <Routes>
          <Route path="/" element={<Today />} />
          <Route path="/history" element={<History />} />
          <Route path="/history/:date" element={<DayDetails />} />
        </Routes>
      </main>
    </div>
  );
}
