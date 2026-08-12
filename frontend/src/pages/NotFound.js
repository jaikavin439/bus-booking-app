import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link } from "react-router-dom";
import { BusFront } from "lucide-react";
export default function NotFound() {
    return (_jsxs("div", { className: "flex flex-col items-center text-center py-24 px-6", children: [_jsx(BusFront, { size: 40, className: "text-ink-soft mb-4" }), _jsx("h1", { className: "font-display font-bold text-2xl text-ink mb-2", children: "Page not found" }), _jsx("p", { className: "text-sm text-ink-soft mb-5", children: "The page you're looking for doesn't exist or has moved." }), _jsx(Link, { to: "/", className: "text-sm font-semibold text-navy-700 hover:underline", children: "Back to home" })] }));
}
//# sourceMappingURL=NotFound.js.map