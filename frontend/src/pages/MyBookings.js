import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { TicketX, Download, Eye, X } from "lucide-react";
import * as api from "../services/mockApi";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/ui/Toast";
import { Badge, Button, Card, EmptyState, Spinner } from "../components/ui/primitives";
const TABS = [
    { key: "UPCOMING", label: "Upcoming" },
    { key: "COMPLETED", label: "Completed" },
    { key: "CANCELLED", label: "Cancelled" },
];
function statusTone(s) {
    return s === "UPCOMING" ? "amber" : s === "COMPLETED" ? "green" : "red";
}
export default function MyBookings() {
    const { user } = useAuth();
    const { show } = useToast();
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState("UPCOMING");
    const [cancelTarget, setCancelTarget] = useState(null);
    const [cancelling, setCancelling] = useState(false);
    function load() {
        if (!user)
            return;
        setLoading(true);
        api.getMyBookings(user.id).then(setBookings).finally(() => setLoading(false));
    }
    useEffect(load, [user]); // eslint-disable-line react-hooks/exhaustive-deps
    if (!user) {
        return _jsx(EmptyState, { title: "Log in to view your bookings", message: "Sign in to see your upcoming, completed and cancelled trips.", action: _jsx(Link, { to: "/login", className: "text-sm font-semibold text-navy-700 hover:underline", children: "Log in" }) });
    }
    const filtered = bookings.filter((b) => b.status === tab);
    const refundPreview = cancelTarget ? api.previewRefund(cancelTarget) : null;
    async function confirmCancel() {
        if (!cancelTarget)
            return;
        setCancelling(true);
        try {
            await api.cancelBooking(cancelTarget.id);
            show("Booking cancelled. Refund has been initiated.", "success");
            setCancelTarget(null);
            load();
        }
        catch (e) {
            show(e.message || "Could not cancel this booking.", "error");
        }
        finally {
            setCancelling(false);
        }
    }
    return (_jsxs("div", { className: "max-w-4xl mx-auto px-4 sm:px-6 py-8", children: [_jsx("h1", { className: "font-display font-bold text-xl text-ink mb-5", children: "My bookings" }), _jsx("div", { className: "flex gap-1 mb-6 border-b border-line", children: TABS.map((t) => (_jsxs("button", { onClick: () => setTab(t.key), className: `px-4 py-2.5 text-sm font-semibold focus-ring ${tab === t.key ? "text-navy-950 border-b-2 border-amber-500" : "text-ink-soft"}`, children: [t.label, " ", bookings.filter((b) => b.status === t.key).length > 0 && `(${bookings.filter((b) => b.status === t.key).length})`] }, t.key))) }), loading && _jsx("div", { className: "flex justify-center py-16", children: _jsx(Spinner, { size: 26 }) }), !loading && filtered.length === 0 && (_jsx(EmptyState, { icon: _jsx(TicketX, { size: 36 }), title: `No ${tab.toLowerCase()} bookings`, message: "Bookings you make will show up here.", action: _jsx(Link, { to: "/search", className: "text-sm font-semibold text-navy-700 hover:underline", children: "Search buses" }) })), _jsx("div", { className: "space-y-4", children: filtered.map((b) => (_jsxs(Card, { className: "p-5", children: [_jsxs("div", { className: "flex flex-wrap items-start justify-between gap-3 mb-3", children: [_jsxs("div", { children: [_jsx("p", { className: "font-mono text-xs text-ink-soft", children: b.id }), _jsx("h3", { className: "font-display font-semibold text-ink", children: b.busName }), _jsxs("p", { className: "text-sm text-ink-soft", children: [b.source, " \u2192 ", b.destination, " \u00B7 ", b.date, " \u00B7 ", b.departureTime] })] }), _jsx(Badge, { tone: statusTone(b.status), children: b.status })] }), _jsxs("div", { className: "flex flex-wrap items-center justify-between gap-3 text-sm", children: [_jsxs("div", { className: "text-ink-soft", children: ["Seats ", _jsx("span", { className: "font-mono text-ink font-semibold", children: b.seats.join(", ") }), " \u00B7 Amount ", _jsxs("span", { className: "font-semibold text-ink", children: ["\u20B9", b.total] })] }), _jsxs("div", { className: "flex gap-2", children: [_jsx(Link, { to: `/confirmation/${b.id}`, children: _jsxs(Button, { size: "sm", variant: "outline", children: [_jsx(Eye, { size: 14 }), " View"] }) }), _jsxs(Button, { size: "sm", variant: "outline", onClick: () => window.print(), children: [_jsx(Download, { size: 14 }), " Download"] }), b.status === "UPCOMING" && (_jsxs(Button, { size: "sm", variant: "danger", onClick: () => setCancelTarget(b), children: [_jsx(X, { size: 14 }), " Cancel"] }))] })] }), b.status === "CANCELLED" && b.refundAmount !== undefined && (_jsxs("p", { className: "text-xs text-ink-soft mt-2", children: ["Refund of \u20B9", b.refundAmount, " initiated on ", b.cancelledAt?.slice(0, 10), "."] }))] }, b.id))) }), cancelTarget && refundPreview && (_jsx("div", { className: "fixed inset-0 z-50 grid place-items-center bg-black/40 p-4", children: _jsxs(Card, { className: "max-w-sm w-full p-6", children: [_jsx("h3", { className: "font-display font-semibold text-lg text-ink mb-2", children: "Cancel this booking?" }), _jsxs("p", { className: "text-sm text-ink-soft mb-4", children: [cancelTarget.id, " \u00B7 ", cancelTarget.source, " \u2192 ", cancelTarget.destination, " on ", cancelTarget.date] }), _jsxs("div", { className: "bg-paper-dim rounded-lg p-3 text-sm mb-5", children: [_jsxs("div", { className: "flex justify-between mb-1", children: [_jsx("span", { className: "text-ink-soft", children: "Amount paid" }), _jsxs("span", { className: "font-semibold text-ink", children: ["\u20B9", cancelTarget.total] })] }), _jsxs("div", { className: "flex justify-between", children: [_jsxs("span", { className: "text-ink-soft", children: ["Refund (", refundPreview.percent, "%)"] }), _jsxs("span", { className: "font-semibold text-emerald-600", children: ["\u20B9", refundPreview.amount] })] })] }), _jsxs("div", { className: "flex gap-2", children: [_jsx(Button, { variant: "outline", className: "flex-1", onClick: () => setCancelTarget(null), children: "Keep booking" }), _jsx(Button, { variant: "danger", className: "flex-1", onClick: confirmCancel, disabled: cancelling, children: cancelling ? "Cancelling…" : "Confirm cancel" })] })] }) }))] }));
}
//# sourceMappingURL=MyBookings.js.map