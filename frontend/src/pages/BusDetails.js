import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import { Star, MapPin, Wifi, BatteryCharging, Droplets, Layers, Lightbulb, DoorOpen, Satellite, ShieldCheck } from "lucide-react";
import * as api from "../services/mockApi";
import { Spinner, Badge, Button } from "../components/ui/primitives";
const AMENITY_ICON = {
    "WiFi": _jsx(Wifi, { size: 15 }),
    "Charging Point": _jsx(BatteryCharging, { size: 15 }),
    "Water Bottle": _jsx(Droplets, { size: 15 }),
    "Blanket": _jsx(Layers, { size: 15 }),
    "Pillow": _jsx(Layers, { size: 15 }),
    "Reading Light": _jsx(Lightbulb, { size: 15 }),
    "Emergency Exit": _jsx(DoorOpen, { size: 15 }),
    "GPS Tracking": _jsx(Satellite, { size: 15 }),
};
const TABS = ["Overview", "Amenities", "Boarding Points", "Dropping Points", "Reviews", "Cancellation Policy"];
export default function BusDetails() {
    const { scheduleId } = useParams();
    const [params] = useSearchParams();
    const navigate = useNavigate();
    const from = params.get("from") || "";
    const to = params.get("to") || "";
    const date = params.get("date") || "";
    const [schedule, setSchedule] = useState(null);
    const [tab, setTab] = useState("Overview");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    useEffect(() => {
        if (!scheduleId)
            return;
        setLoading(true);
        api.getSchedule(scheduleId).then(setSchedule).catch((e) => setError(e.message)).finally(() => setLoading(false));
    }, [scheduleId]);
    if (loading)
        return _jsx("div", { className: "flex justify-center py-24", children: _jsx(Spinner, { size: 28 }) });
    if (error || !schedule)
        return _jsx("div", { className: "max-w-3xl mx-auto px-4 py-16 text-center text-ink-soft", children: error || "Bus not found." });
    const route = api.getRoute(schedule.routeId);
    const lowestPrice = Math.min(...schedule.seats.map((s) => s.price));
    return (_jsxs("div", { className: "max-w-5xl mx-auto px-4 sm:px-6 py-8", children: [_jsxs("div", { className: "bg-white rounded-2xl border border-line p-5 sm:p-6 mb-6", children: [_jsxs("div", { className: "flex flex-wrap items-start justify-between gap-4", children: [_jsxs("div", { children: [_jsx("h1", { className: "font-display font-bold text-2xl text-ink mb-1", children: schedule.busName }), _jsxs("div", { className: "flex items-center gap-2 text-sm text-ink-soft flex-wrap", children: [_jsx(Badge, { children: schedule.busType }), _jsx(Badge, { children: schedule.singleMultiAxle }), _jsxs("span", { className: "flex items-center gap-1", children: [_jsx(Star, { size: 13, className: "fill-amber-400 text-amber-400" }), schedule.rating, " (", schedule.reviewCount, ")"] })] })] }), _jsxs("div", { className: "text-right", children: [_jsxs("p", { className: "text-2xl font-display font-bold text-ink", children: ["\u20B9", lowestPrice, _jsx("span", { className: "text-sm font-normal text-ink-soft", children: " onwards" })] }), _jsxs("p", { className: `text-xs font-medium ${schedule.availableSeats <= 5 ? "text-red-600" : "text-emerald-600"}`, children: [schedule.availableSeats, " seats available"] })] })] }), _jsxs("div", { className: "flex items-center gap-6 sm:gap-10 mt-5 pt-5 border-t border-line font-mono", children: [_jsxs("div", { children: [_jsx("p", { className: "text-lg font-semibold text-ink", children: schedule.departureTime }), _jsx("p", { className: "text-xs text-ink-soft", children: from })] }), _jsxs("div", { className: "flex-1 text-center text-xs text-ink-soft", children: [Math.floor(schedule.durationMins / 60), "h ", schedule.durationMins % 60, "m"] }), _jsxs("div", { children: [_jsx("p", { className: "text-lg font-semibold text-ink", children: schedule.arrivalTime }), _jsx("p", { className: "text-xs text-ink-soft", children: to })] })] }), _jsx(Button, { className: "w-full sm:w-auto mt-5", onClick: () => navigate(`/seats/${schedule.id}?from=${from}&to=${to}&date=${date}`), children: "Select Seats" })] }), _jsxs("div", { className: "bg-white rounded-2xl border border-line overflow-hidden", children: [_jsx("div", { className: "flex overflow-x-auto border-b border-line", children: TABS.map((t) => (_jsx("button", { onClick: () => setTab(t), className: `px-4 py-3 text-sm font-semibold whitespace-nowrap focus-ring ${tab === t ? "text-navy-950 border-b-2 border-amber-500" : "text-ink-soft"}`, children: t }, t))) }), _jsxs("div", { className: "p-5 sm:p-6", children: [tab === "Overview" && (_jsxs("div", { className: "space-y-3 text-sm text-ink-soft", children: [_jsxs("p", { children: [_jsx("span", { className: "font-semibold text-ink", children: "Operator:" }), " ", api.getOperator(schedule.operatorId)?.name] }), _jsxs("p", { children: [_jsx("span", { className: "font-semibold text-ink", children: "Route distance:" }), " ", route?.distanceKm, " km"] }), _jsxs("p", { children: [_jsx("span", { className: "font-semibold text-ink", children: "Bus type:" }), " ", schedule.busType, " \u00B7 ", schedule.singleMultiAxle] }), _jsxs("p", { className: "flex items-center gap-1.5", children: [_jsx(ShieldCheck, { size: 15, className: "text-emerald-600" }), " Verified operator on BusGo since 2021."] })] })), tab === "Amenities" && (_jsx("div", { className: "grid grid-cols-2 sm:grid-cols-4 gap-3", children: schedule.amenities.map((a) => (_jsxs("div", { className: "flex items-center gap-2 text-sm text-ink bg-paper-dim rounded-lg px-3 py-2.5", children: [AMENITY_ICON[a], " ", a] }, a))) })), tab === "Boarding Points" && (_jsx("ul", { className: "space-y-3", children: route?.boardingPoints.map((p) => (_jsxs("li", { className: "flex items-start gap-2 text-sm", children: [_jsx(MapPin, { size: 15, className: "text-navy-700 mt-0.5 shrink-0" }), _jsxs("div", { children: [_jsxs("span", { className: "font-semibold text-ink", children: [p.time, " \u2014 ", p.name] }), _jsx("p", { className: "text-ink-soft text-xs", children: p.landmark })] })] }, p.id))) })), tab === "Dropping Points" && (_jsx("ul", { className: "space-y-3", children: route?.droppingPoints.map((p) => (_jsxs("li", { className: "flex items-start gap-2 text-sm", children: [_jsx(MapPin, { size: 15, className: "text-navy-700 mt-0.5 shrink-0" }), _jsxs("div", { children: [_jsxs("span", { className: "font-semibold text-ink", children: [p.time, " \u2014 ", p.name] }), _jsx("p", { className: "text-ink-soft text-xs", children: p.landmark })] })] }, p.id))) })), tab === "Reviews" && (_jsx("div", { className: "space-y-4", children: schedule.reviews.map((r) => (_jsxs("div", { className: "border-b border-line pb-4 last:border-0", children: [_jsxs("div", { className: "flex items-center gap-2 mb-1", children: [_jsx("span", { className: "font-semibold text-sm text-ink", children: r.author }), _jsxs("span", { className: "flex items-center gap-0.5 text-xs text-amber-600", children: [_jsx(Star, { size: 12, className: "fill-amber-400 text-amber-400" }), r.rating] }), _jsxs("span", { className: "text-xs text-ink-soft", children: ["\u00B7 ", r.date] })] }), _jsx("p", { className: "text-sm text-ink-soft", children: r.comment })] }, r.id))) })), tab === "Cancellation Policy" && (_jsx("ul", { className: "space-y-2 text-sm", children: schedule.cancellationPolicy.map((p) => (_jsxs("li", { className: "flex justify-between border-b border-line py-2 last:border-0", children: [_jsx("span", { className: "text-ink-soft", children: p.hoursBefore > 0 ? `${p.hoursBefore}+ hours before departure` : "Less than 12 hours before departure" }), _jsxs("span", { className: "font-semibold text-ink", children: [p.refundPercent, "% refund"] })] }, p.hoursBefore))) }))] })] })] }));
}
//# sourceMappingURL=BusDetails.js.map