import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { SlidersHorizontal, X, ArrowLeftRight, BusFront } from "lucide-react";
import * as api from "../services/mockApi";
import { BusCard } from "../components/search/BusCard";
import { FilterPanel, DEFAULT_FILTERS } from "../components/search/FilterPanel";
import { Spinner, EmptyState, Select } from "../components/ui/primitives";
import { CITIES } from "../services/mockData";
const SORT_OPTIONS = [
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
    const [schedules, setSchedules] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [sort, setSort] = useState("departure_early");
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
        if (filters.busTypes.length)
            list = list.filter((s) => filters.busTypes.includes(s.busType));
        if (filters.operators.length)
            list = list.filter((s) => filters.operators.includes(s.operatorId));
        if (filters.minRating)
            list = list.filter((s) => s.rating >= filters.minRating);
        list = list.filter((s) => Math.min(...s.seats.map((x) => x.price)) <= filters.priceMax);
        if (filters.departureSlots.length) {
            list = list.filter((s) => {
                const hour = Number(s.departureTime.split(":")[0]);
                return filters.departureSlots.some((slot) => {
                    if (slot === "early")
                        return hour < 6;
                    if (slot === "morning")
                        return hour >= 6 && hour < 12;
                    if (slot === "afternoon")
                        return hour >= 12 && hour < 18;
                    if (slot === "night")
                        return hour >= 18;
                    return false;
                });
            });
        }
        switch (sort) {
            case "price_asc":
                list.sort((a, b) => Math.min(...a.seats.map(s => s.price)) - Math.min(...b.seats.map(s => s.price)));
                break;
            case "price_desc":
                list.sort((a, b) => Math.min(...b.seats.map(s => s.price)) - Math.min(...a.seats.map(s => s.price)));
                break;
            case "departure_early":
                list.sort((a, b) => a.departureTime.localeCompare(b.departureTime));
                break;
            case "departure_late":
                list.sort((a, b) => b.departureTime.localeCompare(a.departureTime));
                break;
            case "rating":
                list.sort((a, b) => b.rating - a.rating);
                break;
            case "duration":
                list.sort((a, b) => a.durationMins - b.durationMins);
                break;
        }
        return list;
    }, [schedules, filters, sort]);
    return (_jsxs("div", { className: "max-w-6xl mx-auto px-4 sm:px-6 py-6", children: [_jsxs("div", { className: "bg-navy-950 text-white rounded-2xl px-5 py-4 flex flex-wrap items-center justify-between gap-3 mb-6", children: [_jsxs("div", { className: "flex items-center gap-3 font-mono text-sm", children: [_jsx("select", { value: from, onChange: (e) => setParams({ from: e.target.value, to, date }), className: "bg-transparent border border-white/20 rounded-lg px-2.5 py-1.5 font-semibold", children: CITIES.map((c) => _jsx("option", { value: c, className: "text-ink", children: c }, c)) }), _jsx("button", { onClick: swap, "aria-label": "Swap", className: "hover:text-amber-400 focus-ring rounded", children: _jsx(ArrowLeftRight, { size: 16 }) }), _jsx("select", { value: to, onChange: (e) => setParams({ from, to: e.target.value, date }), className: "bg-transparent border border-white/20 rounded-lg px-2.5 py-1.5 font-semibold", children: CITIES.map((c) => _jsx("option", { value: c, className: "text-ink", children: c }, c)) }), _jsx("input", { type: "date", value: date, min: new Date().toISOString().slice(0, 10), onChange: (e) => setParams({ from, to, date: e.target.value }), className: "bg-transparent border border-white/20 rounded-lg px-2.5 py-1.5 font-semibold" })] }), _jsx("p", { className: "text-sm text-white/70", children: loading ? "Searching…" : `${filtered.length} buses found` })] }), _jsxs("div", { className: "flex items-center justify-between mb-4 lg:hidden", children: [_jsxs("button", { onClick: () => setDrawerOpen(true), className: "flex items-center gap-2 text-sm font-semibold px-3 py-2 rounded-lg border border-line focus-ring", children: [_jsx(SlidersHorizontal, { size: 15 }), " Filters"] }), _jsx(Select, { value: sort, onChange: (e) => setSort(e.target.value), className: "w-auto py-2", children: SORT_OPTIONS.map((o) => _jsx("option", { value: o.key, children: o.label }, o.key)) })] }), _jsxs("div", { className: "grid lg:grid-cols-[260px_1fr] gap-6", children: [_jsx("aside", { className: "hidden lg:block bg-white rounded-2xl border border-line p-5 h-fit sticky top-20", children: _jsx(FilterPanel, { filters: filters, setFilters: setFilters, onClear: () => setFilters(DEFAULT_FILTERS) }) }), drawerOpen && (_jsxs("div", { className: "fixed inset-0 z-50 lg:hidden", children: [_jsx("div", { className: "absolute inset-0 bg-black/40", onClick: () => setDrawerOpen(false) }), _jsxs("div", { className: "absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl p-5 max-h-[85vh] overflow-y-auto", children: [_jsxs("div", { className: "flex items-center justify-between mb-4", children: [_jsx("span", { className: "font-display font-semibold", children: "Filters" }), _jsx("button", { onClick: () => setDrawerOpen(false), "aria-label": "Close filters", className: "focus-ring rounded", children: _jsx(X, { size: 20 }) })] }), _jsx(FilterPanel, { filters: filters, setFilters: setFilters, onClear: () => setFilters(DEFAULT_FILTERS) }), _jsxs("button", { onClick: () => setDrawerOpen(false), className: "w-full mt-5 bg-amber-500 text-navy-950 font-semibold py-3 rounded-lg", children: ["Show ", filtered.length, " buses"] })] })] })), _jsxs("div", { children: [_jsx("div", { className: "hidden lg:flex justify-end mb-4", children: _jsx(Select, { value: sort, onChange: (e) => setSort(e.target.value), className: "w-auto py-2", children: SORT_OPTIONS.map((o) => _jsx("option", { value: o.key, children: o.label }, o.key)) }) }), loading && (_jsx("div", { className: "flex items-center justify-center py-24 text-navy-700", children: _jsx(Spinner, { size: 28 }) })), !loading && error && (_jsx(EmptyState, { title: "Couldn't complete search", message: error, icon: _jsx(BusFront, { size: 40 }) })), !loading && !error && filtered.length === 0 && (_jsx(EmptyState, { title: "No buses available", message: `No buses run from ${from} to ${to} on this date. Try a different date or route.`, icon: _jsx(BusFront, { size: 40 }), action: _jsx(Link, { to: "/", className: "text-sm font-semibold text-navy-700 hover:underline", children: "Back to search" }) })), !loading && !error && filtered.length > 0 && (_jsx("div", { className: "space-y-4", children: filtered.map((s) => _jsx(BusCard, { schedule: s, from: from, to: to, date: date }, s.id)) }))] })] })] }));
}
//# sourceMappingURL=SearchResults.js.map