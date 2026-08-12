import type { BusType, SearchFilters } from "../../types";
import { OPERATORS } from "../../services/mockData";

const BUS_TYPES: BusType[] = ["AC Sleeper", "Non-AC Sleeper", "AC Seater", "Non-AC Seater"];
const SLOTS = [
  { key: "early", label: "Before 6 AM" },
  { key: "morning", label: "6 AM – 12 PM" },
  { key: "afternoon", label: "12 PM – 6 PM" },
  { key: "night", label: "After 6 PM" },
];

export function FilterPanel({ filters, setFilters, onClear }: {
  filters: SearchFilters;
  setFilters: (f: SearchFilters) => void;
  onClear: () => void;
}) {
  function toggle<K extends "departureSlots" | "busTypes" | "operators">(key: K, value: string) {
    const list = filters[key] as string[];
    const next = list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
    setFilters({ ...filters, [key]: next });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-display font-semibold text-ink">Filters</h3>
        <button onClick={onClear} className="text-xs font-semibold text-navy-700 hover:underline focus-ring">Clear all</button>
      </div>

      <div>
        <p className="text-sm font-semibold text-ink mb-2">Departure time</p>
        <div className="grid grid-cols-2 gap-2">
          {SLOTS.map((s) => (
            <button
              key={s.key}
              onClick={() => toggle("departureSlots", s.key)}
              className={`text-xs px-2.5 py-2 rounded-lg border focus-ring text-left ${
                filters.departureSlots.includes(s.key) ? "bg-navy-950 text-white border-navy-950" : "border-line text-ink-soft"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="text-sm font-semibold text-ink mb-2">Bus type</p>
        <div className="space-y-1.5">
          {BUS_TYPES.map((t) => (
            <label key={t} className="flex items-center gap-2 text-sm text-ink-soft cursor-pointer">
              <input type="checkbox" checked={filters.busTypes.includes(t)} onChange={() => toggle("busTypes", t)}
                className="rounded accent-amber-500" />
              {t}
            </label>
          ))}
        </div>
      </div>

      <div>
        <p className="text-sm font-semibold text-ink mb-2">Operator</p>
        <div className="space-y-1.5">
          {OPERATORS.map((op) => (
            <label key={op.id} className="flex items-center gap-2 text-sm text-ink-soft cursor-pointer">
              <input type="checkbox" checked={filters.operators.includes(op.id)} onChange={() => toggle("operators", op.id)}
                className="rounded accent-amber-500" />
              {op.name}
            </label>
          ))}
        </div>
      </div>

      <div>
        <p className="text-sm font-semibold text-ink mb-2">Max price: ₹{filters.priceMax}</p>
        <input
          type="range" min={300} max={1500} step={50} value={filters.priceMax}
          onChange={(e) => setFilters({ ...filters, priceMax: Number(e.target.value) })}
          className="w-full accent-amber-500"
        />
      </div>

      <div>
        <p className="text-sm font-semibold text-ink mb-2">Minimum rating</p>
        <div className="flex gap-2">
          {[0, 3, 3.5, 4, 4.5].map((r) => (
            <button
              key={r}
              onClick={() => setFilters({ ...filters, minRating: r })}
              className={`text-xs px-2.5 py-1.5 rounded-full border focus-ring ${
                filters.minRating === r ? "bg-navy-950 text-white border-navy-950" : "border-line text-ink-soft"
              }`}
            >
              {r === 0 ? "Any" : `${r}+`}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export const DEFAULT_FILTERS: SearchFilters = {
  departureSlots: [], priceMin: 0, priceMax: 1500, busTypes: [], operators: [], minRating: 0, amenities: [], axle: [],
};
