import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeftRight, MapPin, Calendar, Search } from "lucide-react";
import { CITIES } from "../../services/mockData";

export function SearchWidget({ compact = false }: { compact?: boolean }) {
  const navigate = useNavigate();
  const today = new Date().toISOString().slice(0, 10);
  const [source, setSource] = useState("Chennai");
  const [destination, setDestination] = useState("Madurai");
  const [date, setDate] = useState(today);
  const [tripType, setTripType] = useState<"one-way" | "round-trip">("one-way");
  const [returnDate, setReturnDate] = useState("");
  const [error, setError] = useState("");

  function swap() {
    setSource(destination);
    setDestination(source);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (source === destination) {
      setError("Source and destination cannot be the same city.");
      return;
    }
    if (date < today) {
      setError("Please choose a journey date from today onward.");
      return;
    }
    if (tripType === "round-trip" && returnDate && returnDate < date) {
      setError("Return date must be after the journey date.");
      return;
    }
    setError("");
    navigate(`/search?from=${encodeURIComponent(source)}&to=${encodeURIComponent(destination)}&date=${date}`);
  }

  return (
    <form
      onSubmit={submit}
      className={`bg-white rounded-2xl shadow-xl border border-line ${compact ? "p-4" : "p-5 sm:p-6"}`}
    >
      <div className="flex gap-2 mb-4 text-sm font-medium">
        <button type="button" onClick={() => setTripType("one-way")}
          className={`px-3 py-1.5 rounded-full border focus-ring ${tripType === "one-way" ? "bg-navy-950 text-white border-navy-950" : "border-line text-ink-soft"}`}>
          One Way
        </button>
        <button type="button" onClick={() => setTripType("round-trip")}
          className={`px-3 py-1.5 rounded-full border focus-ring ${tripType === "round-trip" ? "bg-navy-950 text-white border-navy-950" : "border-line text-ink-soft"}`}>
          Round Trip
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr_1fr_auto] gap-3 items-end">
        <label className="block">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-ink-soft uppercase tracking-wide mb-1.5">
            <MapPin size={13} /> From
          </span>
          <select value={source} onChange={(e) => setSource(e.target.value)} className="w-full rounded-lg border border-line px-3 py-2.5 text-sm font-semibold focus-ring outline-none">
            {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>

        <button type="button" onClick={swap} aria-label="Swap source and destination"
          className="hidden sm:grid place-items-center w-9 h-9 rounded-full border border-line hover:bg-navy-900/5 focus-ring mb-0.5">
          <ArrowLeftRight size={15} />
        </button>

        <label className="block">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-ink-soft uppercase tracking-wide mb-1.5">
            <MapPin size={13} /> To
          </span>
          <select value={destination} onChange={(e) => setDestination(e.target.value)} className="w-full rounded-lg border border-line px-3 py-2.5 text-sm font-semibold focus-ring outline-none">
            {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>

        <label className="block">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-ink-soft uppercase tracking-wide mb-1.5">
            <Calendar size={13} /> Journey date
          </span>
          <input type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)}
            className="w-full rounded-lg border border-line px-3 py-2.5 text-sm font-semibold focus-ring outline-none" />
        </label>

        <button type="submit" className="h-[42px] px-6 rounded-lg bg-amber-500 text-navy-950 font-bold text-sm hover:bg-amber-400 focus-ring inline-flex items-center justify-center gap-2 whitespace-nowrap">
          <Search size={16} /> Search
        </button>
      </div>

      {tripType === "round-trip" && (
        <div className="mt-3 max-w-xs">
          <label className="block">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-ink-soft uppercase tracking-wide mb-1.5">
              <Calendar size={13} /> Return date (optional)
            </span>
            <input type="date" min={date} value={returnDate} onChange={(e) => setReturnDate(e.target.value)}
              className="w-full rounded-lg border border-line px-3 py-2.5 text-sm font-semibold focus-ring outline-none" />
          </label>
        </div>
      )}

      {error && <p className="text-sm text-red-600 mt-3" role="alert">{error}</p>}
    </form>
  );
}
