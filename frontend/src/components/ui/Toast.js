import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createContext, useCallback, useContext, useState } from "react";
import { CheckCircle2, XCircle, Info, X } from "lucide-react";
const Ctx = createContext(null);
export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);
    const show = useCallback((message, type = "info") => {
        const id = Date.now() + Math.random();
        setToasts((t) => [...t, { id, message, type }]);
        setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
    }, []);
    return (_jsxs(Ctx.Provider, { value: { show }, children: [children, _jsx("div", { className: "fixed bottom-4 right-4 z-[100] flex flex-col gap-2 w-[calc(100%-2rem)] max-w-sm", children: toasts.map((t) => (_jsxs("div", { role: "status", className: `flex items-start gap-2 rounded-xl border px-4 py-3 shadow-lg bg-white animate-[fadein_.2s_ease-out] ${t.type === "success" ? "border-emerald-200" : t.type === "error" ? "border-red-200" : "border-navy-700/20"}`, children: [t.type === "success" && _jsx(CheckCircle2, { size: 18, className: "text-emerald-600 mt-0.5 shrink-0" }), t.type === "error" && _jsx(XCircle, { size: 18, className: "text-red-600 mt-0.5 shrink-0" }), t.type === "info" && _jsx(Info, { size: 18, className: "text-navy-700 mt-0.5 shrink-0" }), _jsx("p", { className: "text-sm text-ink flex-1", children: t.message }), _jsx("button", { onClick: () => setToasts((ts) => ts.filter((x) => x.id !== t.id)), className: "text-ink-soft hover:text-ink focus-ring rounded", "aria-label": "Dismiss notification", children: _jsx(X, { size: 14 }) })] }, t.id))) })] }));
}
export function useToast() {
    const ctx = useContext(Ctx);
    if (!ctx)
        throw new Error("useToast must be used within ToastProvider");
    return ctx;
}
//# sourceMappingURL=Toast.js.map