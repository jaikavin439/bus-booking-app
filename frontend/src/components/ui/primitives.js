import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export function Button({ variant = "primary", size = "md", className = "", children, ...props }) {
    const base = "inline-flex items-center justify-center gap-2 font-semibold rounded-lg transition-colors focus-ring disabled:opacity-50 disabled:cursor-not-allowed";
    const variants = {
        primary: "bg-amber-500 text-navy-950 hover:bg-amber-400",
        secondary: "bg-navy-900 text-white hover:bg-navy-800",
        outline: "border border-navy-700/30 text-navy-900 hover:bg-navy-900/5",
        ghost: "text-navy-900 hover:bg-navy-900/5",
        danger: "bg-red-600 text-white hover:bg-red-700",
    };
    const sizes = { sm: "text-sm px-3 py-1.5", md: "text-sm px-4 py-2.5", lg: "text-base px-6 py-3" };
    return (_jsx("button", { className: `${base} ${variants[variant]} ${sizes[size]} ${className}`, ...props, children: children }));
}
export function Input({ label, error, hint, className = "", ...props }) {
    return (_jsxs("label", { className: "block", children: [label && _jsx("span", { className: "block text-sm font-medium text-ink mb-1.5", children: label }), _jsx("input", { className: `w-full rounded-lg border px-3.5 py-2.5 text-sm bg-white focus-ring outline-none transition-colors ${error ? "border-red-400" : "border-line focus:border-navy-600"} ${className}`, ...props }), hint && !error && _jsx("span", { className: "block text-xs text-ink-soft mt-1", children: hint }), error && _jsx("span", { className: "block text-xs text-red-600 mt-1", children: error })] }));
}
export function Select({ label, error, className = "", children, ...props }) {
    return (_jsxs("label", { className: "block", children: [label && _jsx("span", { className: "block text-sm font-medium text-ink mb-1.5", children: label }), _jsx("select", { className: `w-full rounded-lg border px-3.5 py-2.5 text-sm bg-white focus-ring outline-none transition-colors ${error ? "border-red-400" : "border-line focus:border-navy-600"} ${className}`, ...props, children: children }), error && _jsx("span", { className: "block text-xs text-red-600 mt-1", children: error })] }));
}
export function Card({ className = "", children }) {
    return _jsx("div", { className: `bg-white rounded-2xl border border-line ${className}`, children: children });
}
export function Badge({ children, tone = "neutral" }) {
    const tones = {
        neutral: "bg-navy-900/5 text-navy-800",
        amber: "bg-amber-500/15 text-amber-600",
        green: "bg-emerald-500/10 text-emerald-700",
        red: "bg-red-500/10 text-red-700",
    };
    return _jsx("span", { className: `inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${tones[tone]}`, children: children });
}
export function Spinner({ size = 20 }) {
    return (_jsxs("svg", { className: "animate-spin text-current", width: size, height: size, viewBox: "0 0 24 24", fill: "none", "aria-label": "Loading", children: [_jsx("circle", { className: "opacity-25", cx: "12", cy: "12", r: "10", stroke: "currentColor", strokeWidth: "4" }), _jsx("path", { className: "opacity-75", fill: "currentColor", d: "M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" })] }));
}
export function EmptyState({ icon, title, message, action }) {
    return (_jsxs("div", { className: "flex flex-col items-center text-center py-16 px-6", children: [icon && _jsx("div", { className: "mb-4 text-ink-soft", children: icon }), _jsx("h3", { className: "font-display font-semibold text-lg text-ink mb-1", children: title }), _jsx("p", { className: "text-sm text-ink-soft max-w-sm mb-4", children: message }), action] }));
}
//# sourceMappingURL=primitives.js.map