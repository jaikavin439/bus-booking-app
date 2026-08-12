import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { OPERATORS } from "../../services/mockData";
const BUS_TYPES = ["AC Sleeper", "Non-AC Sleeper", "AC Seater", "Non-AC Seater"];
const SLOTS = [
    { key: "early", label: "Before 6 AM" },
    { key: "morning", label: "6 AM – 12 PM" },
    { key: "afternoon", label: "12 PM – 6 PM" },
    { key: "night", label: "After 6 PM" },
];
export function FilterPanel({ filters, setFilters, onClear }) {
    function toggle(key, value) {
        const list = filters[key];
        const next = list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
        setFilters({ ...filters, [key]: next });
    }
    return (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("h3", { className: "font-display font-semibold text-ink", children: "Filters" }), _jsx("button", { onClick: onClear, className: "text-xs font-semibold text-navy-700 hover:underline focus-ring", children: "Clear all" })] }), _jsxs("div", { children: [_jsx("p", { className: "text-sm font-semibold text-ink mb-2", children: "Departure time" }), _jsx("div", { className: "grid grid-cols-2 gap-2", children: SLOTS.map((s) => (_jsx("button", { onClick: () => toggle("departureSlots", s.key), className: `text-xs px-2.5 py-2 rounded-lg border focus-ring text-left ${filters.departureSlots.includes(s.key) ? "bg-navy-950 text-white border-navy-950" : "border-line text-ink-soft"}`, children: s.label }, s.key))) })] }), _jsxs("div", { children: [_jsx("p", { className: "text-sm font-semibold text-ink mb-2", children: "Bus type" }), _jsx("div", { className: "space-y-1.5", children: BUS_TYPES.map((t) => (_jsxs("label", { className: "flex items-center gap-2 text-sm text-ink-soft cursor-pointer", children: [_jsx("input", { type: "checkbox", checked: filters.busTypes.includes(t), onChange: () => toggle("busTypes", t), className: "rounded accent-amber-500" }), t] }, t))) })] }), _jsxs("div", { children: [_jsx("p", { className: "text-sm font-semibold text-ink mb-2", children: "Operator" }), _jsx("div", { className: "space-y-1.5", children: OPERATORS.map((op) => (_jsxs("label", { className: "flex items-center gap-2 text-sm text-ink-soft cursor-pointer", children: [_jsx("input", { type: "checkbox", checked: filters.operators.includes(op.id), onChange: () => toggle("operators", op.id), className: "rounded accent-amber-500" }), op.name] }, op.id))) })] }), _jsxs("div", { children: [_jsxs("p", { className: "text-sm font-semibold text-ink mb-2", children: ["Max price: \u20B9", filters.priceMax] }), _jsx("input", { type: "range", min: 300, max: 1500, step: 50, value: filters.priceMax, onChange: (e) => setFilters({ ...filters, priceMax: Number(e.target.value) }), className: "w-full accent-amber-500" })] }), _jsxs("div", { children: [_jsx("p", { className: "text-sm font-semibold text-ink mb-2", children: "Minimum rating" }), _jsx("div", { className: "flex gap-2", children: [0, 3, 3.5, 4, 4.5].map((r) => (_jsx("button", { onClick: () => setFilters({ ...filters, minRating: r }), className: `text-xs px-2.5 py-1.5 rounded-full border focus-ring ${filters.minRating === r ? "bg-navy-950 text-white border-navy-950" : "border-line text-ink-soft"}`, children: r === 0 ? "Any" : `${r}+` }, r))) })] })] }));
}
export const DEFAULT_FILTERS = {
    departureSlots: [], priceMin: 0, priceMax: 1500, busTypes: [], operators: [], minRating: 0, amenities: [], axle: [],
};
//# sourceMappingURL=FilterPanel.js.map