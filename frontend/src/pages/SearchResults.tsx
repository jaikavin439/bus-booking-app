import { useEffect, useMemo, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { SlidersHorizontal, X, ArrowLeftRight, BusFront } from "lucide-react";
import type { Schedule, SortKey } from "../types";
import * as api from "../services/mockApi";
import { BusCard } from "../components/search/BusCard";
import { FilterPanel, DEFAULT_FILTERS } from "../components/search/FilterPanel";
import { Spinner, EmptyState, Select } from "../components/ui/primitives";
import { CITIES } from "../services/mockData";

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "departure_early", label: "Departure: Earliest" },
  { key: "departure_late", label: "Departure: Latest" },
  { key: "price_asc", label: "Price: Low to High" },
  { key: "price_desc", label: "Price: High to Low" },
  { key: "rating", label: "Rating" },
  { key: "duration", label: "Duration" },
];

export default function SearchResults() {
  const [params, setParams] = useSearchParams();
  const from = params.get("from") || "Chennai";
  const to = params.get("to") || "Madurai";
  const date = params.get("date") || new Date().toISOString().slice(0, 10);

  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sort, setSort] = useState<SortKey>("departure_early");
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError("");
    api.searchBuses({ source: from, destination: to, date })
      .then(setSchedules)
      .catch((e) => setError(e.message || "Something went wrong while searching buses."))
      .finally(() => setLoading(false));
  }, [from, to, date]);

  function swap() {
    setParams({ from: to, to: from, date });
  }

  const filtered = useMemo(() => {
    let list = [...schedules];
    if (filters.busTypes.length) list = list.filter((s) => filters.busTypes.includes(s.busType));
    if (filters.operators.length) list = list.filter((s) => filters.operators.includes(s.operatorId));
    if (filters.minRating) list = list.filter((s) => s.rating >= filters.minRating);
    list = list.filter((s) => Math.min(...s.seats.map((x) => x.price)) <= filters.priceMax);
    if (filters.departureSlots.length) {
      list = list.filter((s) => {
        const hour = Number(s.departureTime.split(":")[0]);
        return filters.departureSlots.some((slot) => {
          if (slot === "early") return hour < 6;
          if (slot === "morning") return hour >= 6 && hour < 12;
          if (slot === "afternoon") return hour >= 12 && hour < 18;
          if (slot === "night") return hour >= 18;
          return false;
        });
      });
    }
    switch (sort) {
      case "price_asc": list.sort((a, b) => Math.min(...a.seats.map(s=>s.price)) - Math.min(...b.seats.map(s=>s.price))); break;
      case "price_desc": list.sort((a, b) => Math.min(...b.seats.map(s=>s.price)) - Math.min(...a.seats.map(s=>s.price))); break;
      case "departure_early": list.sort((a, b) => a.departureTime.localeCompare(b.departureTime)); break;
      case "departure_late": list.sort((a, b) => b.departureTime.localeCompare(a.departureTime)); break;
      case "rating": list.sort((a, b) => b.rating - a.rating); break;
      case "duration": list.sort((a, b) => a.durationMins - b.durationMins); break;
    }
    return list;
  }, [schedules, filters, sort]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
      <div className="bg-navy-950 text-white rounded-2xl px-5 py-4 flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-3 font-mono text-sm">
          <select value={from} onChange={(e) => setParams({ from: e.target.value, to, date })}
            className="bg-transparent border border-white/20 rounded-lg px-2.5 py-1.5 font-semibold">
            {CITIES.map((c) => <option key={c} value={c} className="text-ink">{c}</option>)}
          </select>
          <button onClick={swap} aria-label="Swap" className="hover:text-amber-400 focus-ring rounded"><ArrowLeftRight size={16} /></button>
          <select value={to} onChange={(e) => setParams({ from, to: e.target.value, date })}
            className="bg-transparent border border-white/20 rounded-lg px-2.5 py-1.5 font-semibold">
            {CITIES.map((c) => <option key={c} value={c} className="text-ink">{c}</option>)}
          </select>
          <input type="date" value={date} min={new Date().toISOString().slice(0,10)} onChange={(e) => setParams({ from, to, date: e.target.value })}
            className="bg-transparent border border-white/20 rounded-lg px-2.5 py-1.5 font-semibold" />
        </div>
        <p className="text-sm text-white/70">{loading ? "Searching…" : `${filtered.length} buses found`}</p>
      </div>

      <div className="flex items-center justify-between mb-4 lg:hidden">
        <button onClick={() => setDrawerOpen(true)} className="flex items-center gap-2 text-sm font-semibold px-3 py-2 rounded-lg border border-line focus-ring">
          <SlidersHorizontal size={15} /> Filters
        </button>
        <Select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className="w-auto py-2">
          {SORT_OPTIONS.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
        </Select>
      </div>

      <div className="grid lg:grid-cols-[260px_1fr] gap-6">
        <aside className="hidden lg:block bg-white rounded-2xl border border-line p-5 h-fit sticky top-20">
          <FilterPanel filters={filters} setFilters={setFilters} onClear={() => setFilters(DEFAULT_FILTERS)} />
        </aside>

        {drawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-black/40" onClick={() => setDrawerOpen(false)} />
            <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl p-5 max-h-[85vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <span className="font-display font-semibold">Filters</span>
                <button onClick={() => setDrawerOpen(false)} aria-label="Close filters" className="focus-ring rounded"><X size={20} /></button>
              </div>
              <FilterPanel filters={filters} setFilters={setFilters} onClear={() => setFilters(DEFAULT_FILTERS)} />
              <button onClick={() => setDrawerOpen(false)} className="w-full mt-5 bg-amber-500 text-navy-950 font-semibold py-3 rounded-lg">
                Show {filtered.length} buses
              </button>
            </div>
          </div>
        )}

        <div>
          <div className="hidden lg:flex justify-end mb-4">
            <Select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className="w-auto py-2">
              {SORT_OPTIONS.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
            </Select>
          </div>

          {loading && (
            <div className="flex items-center justify-center py-24 text-navy-700"><Spinner size={28} /></div>
          )}

          {!loading && error && (
            <EmptyState title="Couldn't complete search" message={error} icon={<BusFront size={40} />} />
          )}

          {!loading && !error && filtered.length === 0 && (
            <EmptyState
              title="No buses available"
              message={`No buses run from ${from} to ${to} on this date. Try a different date or route.`}
              icon={<BusFront size={40} />}
              action={<Link to="/" className="text-sm font-semibold text-navy-700 hover:underline">Back to search</Link>}
            />
          )}

          {!loading && !error && filtered.length > 0 && (
            <div className="space-y-4">
              {filtered.map((s) => <BusCard key={s.id} schedule={s} from={from} to={to} date={date} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
