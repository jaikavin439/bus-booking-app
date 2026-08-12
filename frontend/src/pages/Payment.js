import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Smartphone, CreditCard, Landmark, Wallet, ShieldCheck } from "lucide-react";
import * as api from "../services/mockApi";
import { useAuth } from "../context/AuthContext";
import { useBookingFlow } from "../context/BookingFlowContext";
import { useToast } from "../components/ui/Toast";
import { Button, Input, Card, Spinner } from "../components/ui/primitives";
const TAX_RATE = 0.05;
const CONVENIENCE_FEE = 29;
const METHODS = [
    { key: "UPI", label: "UPI", icon: _jsx(Smartphone, { size: 17 }) },
    { key: "Credit Card", label: "Credit Card", icon: _jsx(CreditCard, { size: 17 }) },
    { key: "Debit Card", label: "Debit Card", icon: _jsx(CreditCard, { size: 17 }) },
    { key: "Net Banking", label: "Net Banking", icon: _jsx(Landmark, { size: 17 }) },
    { key: "Wallet", label: "Wallet", icon: _jsx(Wallet, { size: 17 }) },
];
export default function Payment() {
    const [params] = useSearchParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const { show } = useToast();
    const flow = useBookingFlow();
    const from = params.get("from") || "";
    const to = params.get("to") || "";
    const date = params.get("date") || "";
    const [method, setMethod] = useState("UPI");
    const [upiId, setUpiId] = useState("");
    const [status, setStatus] = useState("idle");
    if (!flow.schedule || !user) {
        navigate("/search");
        return null;
    }
    const baseFare = flow.selectedSeats.reduce((sum, s) => sum + s.price, 0);
    const taxes = Math.round(baseFare * TAX_RATE);
    const discount = flow.appliedCoupon?.discount || 0;
    const total = Math.max(0, baseFare + taxes + CONVENIENCE_FEE - discount);
    async function pay() {
        setStatus("processing");
        try {
            const result = await api.processPayment(method, total);
            if (!result.success) {
                setStatus("failed");
                show("Payment failed. Please try again or use a different method.", "error");
                return;
            }
            const booking = await api.createBooking({
                userId: user.id,
                schedule: flow.schedule,
                boardingPoint: flow.boardingPoint,
                droppingPoint: flow.droppingPoint,
                seats: flow.selectedSeats.map((s) => s.number),
                passengers: flow.passengers,
                baseFare, taxes, convenienceFee: CONVENIENCE_FEE, discount, total,
                couponCode: flow.appliedCoupon?.coupon.code,
                paymentMethod: method,
                paymentId: result.paymentId,
            });
            flow.reset();
            navigate(`/confirmation/${booking.id}`);
        }
        catch (e) {
            setStatus("failed");
            show(e.message || "Something went wrong while processing payment.", "error");
        }
    }
    return (_jsxs("div", { className: "max-w-3xl mx-auto px-4 sm:px-6 py-8", children: [_jsx("h1", { className: "font-display font-bold text-xl text-ink mb-1", children: "Payment" }), _jsxs("p", { className: "text-sm text-ink-soft mb-6", children: [from, " \u2192 ", to, " \u00B7 ", date, " \u00B7 Seats ", flow.selectedSeats.map((s) => s.number).join(", ")] }), _jsxs("div", { className: "grid sm:grid-cols-[1fr_260px] gap-6", children: [_jsx(Card, { className: "p-5", children: status === "processing" ? (_jsxs("div", { className: "flex flex-col items-center justify-center py-16 gap-3 text-navy-700", children: [_jsx(Spinner, { size: 32 }), _jsx("p", { className: "text-sm font-medium", children: "Processing your payment\u2026" }), _jsx("p", { className: "text-xs text-ink-soft", children: "Do not close this window." })] })) : (_jsxs(_Fragment, { children: [_jsx("div", { className: "grid grid-cols-2 sm:grid-cols-3 gap-2 mb-5", children: METHODS.map((m) => (_jsxs("button", { onClick: () => setMethod(m.key), className: `flex flex-col items-center gap-1.5 py-3 rounded-xl border text-xs font-semibold focus-ring ${method === m.key ? "border-navy-950 bg-navy-950 text-white" : "border-line text-ink-soft"}`, children: [m.icon, " ", m.label] }, m.key))) }), method === "UPI" && (_jsx(Input, { label: "UPI ID", placeholder: "yourname@upi", value: upiId, onChange: (e) => setUpiId(e.target.value), hint: "This is a simulated payment \u2014 no money is transferred." })), (method === "Credit Card" || method === "Debit Card") && (_jsxs("div", { className: "grid sm:grid-cols-2 gap-4", children: [_jsx(Input, { label: "Card number", placeholder: "4242 4242 4242 4242", className: "sm:col-span-2" }), _jsx(Input, { label: "Expiry", placeholder: "MM/YY" }), _jsx(Input, { label: "CVV", placeholder: "123", type: "password", maxLength: 3 })] })), method === "Net Banking" && (_jsx(Input, { label: "Select bank", placeholder: "State Bank of India" })), method === "Wallet" && (_jsx(Input, { label: "Registered mobile number", placeholder: "9876543210" })), status === "failed" && (_jsx("p", { className: "text-sm text-red-600 mt-3", role: "alert", children: "Your last payment attempt failed. Please retry." })), _jsxs(Button, { className: "w-full mt-5", onClick: pay, children: ["Pay \u20B9", total] }), _jsxs("p", { className: "flex items-center gap-1.5 justify-center text-xs text-ink-soft mt-3", children: [_jsx(ShieldCheck, { size: 13 }), " Payments are simulated for this demo \u2014 no real charges occur."] })] })) }), _jsxs(Card, { className: "p-5 h-fit space-y-2", children: [_jsx("p", { className: "font-display font-semibold text-ink mb-1", children: "Amount payable" }), _jsxs("div", { className: "text-sm text-ink-soft space-y-1", children: [_jsxs("div", { className: "flex justify-between", children: [_jsx("span", { children: "Base fare" }), _jsxs("span", { children: ["\u20B9", baseFare] })] }), _jsxs("div", { className: "flex justify-between", children: [_jsx("span", { children: "Taxes" }), _jsxs("span", { children: ["\u20B9", taxes] })] }), _jsxs("div", { className: "flex justify-between", children: [_jsx("span", { children: "Convenience fee" }), _jsxs("span", { children: ["\u20B9", CONVENIENCE_FEE] })] }), discount > 0 && _jsxs("div", { className: "flex justify-between text-emerald-600", children: [_jsx("span", { children: "Discount" }), _jsxs("span", { children: ["-\u20B9", discount] })] })] }), _jsxs("div", { className: "flex justify-between font-semibold text-ink text-base border-t border-line pt-2", children: [_jsx("span", { children: "Total" }), _jsxs("span", { children: ["\u20B9", total] })] })] })] })] }));
}
//# sourceMappingURL=Payment.js.map