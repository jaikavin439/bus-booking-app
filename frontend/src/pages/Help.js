import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export default function Help() {
    const faqs = [
        { q: "How do I cancel a ticket?", a: "Go to My Bookings, open the Upcoming tab, and select Cancel on the relevant booking. Refund amount is shown before you confirm." },
        { q: "How long is my seat held for?", a: "Selected seats are held for 10 minutes while you complete passenger details and payment." },
        { q: "Is payment on this site real?", a: "No — this is a demo booking platform. All payments are simulated and no real money is charged." },
        { q: "Can I change passenger details after booking?", a: "Passenger details can't be edited after payment. Cancel and rebook if details need to change." },
    ];
    return (_jsxs("div", { className: "max-w-2xl mx-auto px-4 sm:px-6 py-12", children: [_jsx("h1", { className: "font-display font-bold text-2xl text-ink mb-6", children: "Help centre" }), _jsx("div", { className: "space-y-5", children: faqs.map((f) => (_jsxs("div", { className: "bg-white rounded-xl border border-line p-4", children: [_jsx("p", { className: "font-semibold text-ink text-sm mb-1", children: f.q }), _jsx("p", { className: "text-sm text-ink-soft", children: f.a })] }, f.q))) })] }));
}
//# sourceMappingURL=Help.js.map