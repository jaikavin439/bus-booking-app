import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeftRight, MapPin, Calendar, Search } from "lucide-react";
import { CITIES } from "../../services/mockData";
export function SearchWidget({ compact = false }) {
    const navigate = useNavigate();
    const today = new Date().toISOString().slice(0, 10);
    const [source, setSource] = useState("Chennai");
    const [destination, setDestination] = useState("Madurai");
    const [date, setDate] = useState(today);
    const [tripType, setTripType] = useState("one-way");
    const [returnDate, setReturnDate] = useState("");
    const [error, setError] = useState("");
    function swap() {
        setSource(destination);
        setDestination(source);
    }
    function submit(e) {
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
    return (_jsxs("form", { onSubmit: submit, className: `bg-white rounded-2xl shadow-xl border border-line ${compact ? "p-4" : "p-5 sm:p-6"}`, children: [_jsxs("div", { className: "flex gap-2 mb-4 text-sm font-medium", children: [_jsx("button", { type: "button", onClick: () => setTripType("one-way"), className: `px-3 py-1.5 rounded-full border focus-ring ${tripType === "one-way" ? "bg-navy-950 text-white border-navy-950" : "border-line text-ink-soft"}`, children: "One Way" }), _jsx("button", { type: "button", onClick: () => setTripType("round-trip"), className: `px-3 py-1.5 rounded-full border focus-ring ${tripType === "round-trip" ? "bg-navy-950 text-white border-navy-950" : "border-line text-ink-soft"}`, children: "Round Trip" })] }), _jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr_1fr_auto] gap-3 items-end", children: [_jsxs("label", { className: "block", children: [_jsxs("span", { className: "flex items-center gap-1.5 text-xs font-semibold text-ink-soft uppercase tracking-wide mb-1.5", children: [_jsx(MapPin, { size: 13 }), " From"] }), _jsx("select", { value: source, onChange: (e) => setSource(e.target.value), className: "w-full rounded-lg border border-line px-3 py-2.5 text-sm font-semibold focus-ring outline-none", children: CITIES.map((c) => _jsx("option", { value: c, children: c }, c)) })] }), _jsx("button", { type: "button", onClick: swap, "aria-label": "Swap source and destination", className: "hidden sm:grid place-items-center w-9 h-9 rounded-full border border-line hover:bg-navy-900/5 focus-ring mb-0.5", children: _jsx(ArrowLeftRight, { size: 15 }) }), _jsxs("label", { className: "block", children: [_jsxs("span", { className: "flex items-center gap-1.5 text-xs font-semibold text-ink-soft uppercase tracking-wide mb-1.5", children: [_jsx(MapPin, { size: 13 }), " To"] }), _jsx("select", { value: destination, onChange: (e) => setDestination(e.target.value), className: "w-full rounded-lg border border-line px-3 py-2.5 text-sm font-semibold focus-ring outline-none", children: CITIES.map((c) => _jsx("option", { value: c, children: c }, c)) })] }), _jsxs("label", { className: "block", children: [_jsxs("span", { className: "flex items-center gap-1.5 text-xs font-semibold text-ink-soft uppercase tracking-wide mb-1.5", children: [_jsx(Calendar, { size: 13 }), " Journey date"] }), _jsx("input", { type: "date", min: today, value: date, onChange: (e) => setDate(e.target.value), className: "w-full rounded-lg border border-line px-3 py-2.5 text-sm font-semibold focus-ring outline-none" })] }), _jsxs("button", { type: "submit", className: "h-[42px] px-6 rounded-lg bg-amber-500 text-navy-950 font-bold text-sm hover:bg-amber-400 focus-ring inline-flex items-center justify-center gap-2 whitespace-nowrap", children: [_jsx(Search, { size: 16 }), " Search"] })] }), tripType === "round-trip" && (_jsx("div", { className: "mt-3 max-w-xs", children: _jsxs("label", { className: "block", children: [_jsxs("span", { className: "flex items-center gap-1.5 text-xs font-semibold text-ink-soft uppercase tracking-wide mb-1.5", children: [_jsx(Calendar, { size: 13 }), " Return date (optional)"] }), _jsx("input", { type: "date", min: date, value: returnDate, onChange: (e) => setReturnDate(e.target.value), className: "w-full rounded-lg border border-line px-3 py-2.5 text-sm font-semibold focus-ring outline-none" })] }) })), error && _jsx("p", { className: "text-sm text-red-600 mt-3", role: "alert", children: error })] }));
}
//# sourceMappingURL=SearchWidget.js.map