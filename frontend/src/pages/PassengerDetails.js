import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Tag, X } from "lucide-react";
import * as api from "../services/mockApi";
import { useBookingFlow } from "../context/BookingFlowContext";
import { useToast } from "../components/ui/Toast";
import { Button, Input, Select, Card } from "../components/ui/primitives";
const TAX_RATE = 0.05;
const CONVENIENCE_FEE = 29;
export default function PassengerDetails() {
    const [params] = useSearchParams();
    const navigate = useNavigate();
    const { show } = useToast();
    const flow = useBookingFlow();
    const from = params.get("from") || "";
    const to = params.get("to") || "";
    const date = params.get("date") || "";
    const [passengers, setPassengers] = useState([]);
    const [couponInput, setCouponInput] = useState("");
    const [couponError, setCouponError] = useState("");
    const [errors, setErrors] = useState({});
    const [applying, setApplying] = useState(false);
    useEffect(() => {
        if (!flow.schedule || flow.selectedSeats.length === 0) {
            navigate("/search");
            return;
        }
        setPassengers(flow.selectedSeats.map((s) => ({ seatId: s.id, seatNumber: s.number, name: "", age: "", gender: "", phone: "", email: "" })));
    }, [flow.schedule]); // eslint-disable-line react-hooks/exhaustive-deps
    if (!flow.schedule)
        return null;
    const baseFare = flow.selectedSeats.reduce((sum, s) => sum + s.price, 0);
    const taxes = Math.round(baseFare * TAX_RATE);
    const discount = flow.appliedCoupon?.discount || 0;
    const total = Math.max(0, baseFare + taxes + CONVENIENCE_FEE - discount);
    function updatePassenger(i, patch) {
        setPassengers((prev) => prev.map((p, idx) => (idx === i ? { ...p, ...patch } : p)));
    }
    function validate() {
        const errs = {};
        passengers.forEach((p, i) => {
            if (!p.name.trim())
                errs[`name-${i}`] = "Name is required.";
            const age = Number(p.age);
            if (!p.age || isNaN(age) || age < 1 || age > 110)
                errs[`age-${i}`] = "Enter a valid age.";
            if (!p.gender)
                errs[`gender-${i}`] = "Select gender.";
            if (!/^[6-9]\d{9}$/.test(p.phone.trim()))
                errs[`phone-${i}`] = "Enter a valid 10-digit phone number.";
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email.trim()))
                errs[`email-${i}`] = "Enter a valid email address.";
        });
        setErrors(errs);
        return Object.keys(errs).length === 0;
    }
    async function applyCoupon() {
        if (!couponInput.trim())
            return;
        setApplying(true);
        setCouponError("");
        try {
            const res = await api.validateCoupon(couponInput.trim(), baseFare + taxes + CONVENIENCE_FEE);
            flow.setAppliedCoupon(res);
            show(`Coupon ${res.coupon.code} applied — you saved ₹${res.discount}.`, "success");
        }
        catch (e) {
            setCouponError(e.message || "Invalid coupon.");
        }
        finally {
            setApplying(false);
        }
    }
    function submit() {
        if (!validate()) {
            show("Please fix the highlighted fields.", "error");
            return;
        }
        flow.setPassengers(passengers);
        navigate(`/payment?from=${from}&to=${to}&date=${date}`);
    }
    return (_jsxs("div", { className: "max-w-4xl mx-auto px-4 sm:px-6 py-8", children: [_jsx("h1", { className: "font-display font-bold text-xl text-ink mb-1", children: "Passenger details" }), _jsxs("p", { className: "text-sm text-ink-soft mb-6", children: [flow.schedule.busName, " \u00B7 ", from, " \u2192 ", to, " \u00B7 ", date, " \u00B7 Seats ", flow.selectedSeats.map(s => s.number).join(", ")] }), _jsxs("div", { className: "grid lg:grid-cols-[1fr_320px] gap-6", children: [_jsxs("div", { className: "space-y-4", children: [passengers.map((p, i) => (_jsxs(Card, { className: "p-5", children: [_jsxs("p", { className: "font-mono text-xs font-semibold text-amber-600 mb-3", children: ["SEAT ", p.seatNumber] }), _jsxs("div", { className: "grid sm:grid-cols-2 gap-4", children: [_jsx(Input, { label: "Full name", value: p.name, onChange: (e) => updatePassenger(i, { name: e.target.value }), error: errors[`name-${i}`] }), _jsx(Input, { label: "Age", type: "number", value: p.age, onChange: (e) => updatePassenger(i, { age: e.target.value }), error: errors[`age-${i}`] }), _jsxs(Select, { label: "Gender", value: p.gender, onChange: (e) => updatePassenger(i, { gender: e.target.value }), error: errors[`gender-${i}`], children: [_jsx("option", { value: "", children: "Select" }), _jsx("option", { value: "Male", children: "Male" }), _jsx("option", { value: "Female", children: "Female" }), _jsx("option", { value: "Other", children: "Other" })] }), _jsx(Input, { label: "Phone number", value: p.phone, onChange: (e) => updatePassenger(i, { phone: e.target.value }), error: errors[`phone-${i}`], placeholder: "9876543210" }), _jsx(Input, { label: "Email", type: "email", className: "sm:col-span-2", value: p.email, onChange: (e) => updatePassenger(i, { email: e.target.value }), error: errors[`email-${i}`] })] })] }, p.seatId))), _jsxs(Card, { className: "p-5", children: [_jsxs("p", { className: "text-sm font-semibold text-ink mb-2 flex items-center gap-1.5", children: [_jsx(Tag, { size: 15 }), " Have a coupon?"] }), flow.appliedCoupon ? (_jsxs("div", { className: "flex items-center justify-between bg-emerald-50 text-emerald-700 rounded-lg px-3 py-2 text-sm", children: [_jsxs("span", { className: "font-mono font-semibold", children: [flow.appliedCoupon.coupon.code, " applied \u2014 \u20B9", flow.appliedCoupon.discount, " off"] }), _jsx("button", { onClick: () => { flow.setAppliedCoupon(null); setCouponInput(""); }, "aria-label": "Remove coupon", className: "focus-ring rounded", children: _jsx(X, { size: 16 }) })] })) : (_jsxs("div", { className: "flex gap-2", children: [_jsx(Input, { placeholder: "e.g. FIRSTBUS", value: couponInput, onChange: (e) => setCouponInput(e.target.value.toUpperCase()), error: couponError, className: "flex-1" }), _jsx(Button, { variant: "outline", onClick: applyCoupon, disabled: applying, children: applying ? "Checking…" : "Apply" })] })), _jsx("p", { className: "text-xs text-ink-soft mt-2", children: "Try FIRSTBUS, SAVE100 or WELCOME50." })] })] }), _jsxs(Card, { className: "p-5 h-fit sticky top-20 space-y-3", children: [_jsx("p", { className: "font-display font-semibold text-ink", children: "Booking summary" }), _jsxs("div", { className: "text-sm space-y-1.5 text-ink-soft", children: [_jsxs("div", { className: "flex justify-between", children: [_jsx("span", { children: "Base fare" }), _jsxs("span", { children: ["\u20B9", baseFare] })] }), _jsxs("div", { className: "flex justify-between", children: [_jsx("span", { children: "Taxes" }), _jsxs("span", { children: ["\u20B9", taxes] })] }), _jsxs("div", { className: "flex justify-between", children: [_jsx("span", { children: "Convenience fee" }), _jsxs("span", { children: ["\u20B9", CONVENIENCE_FEE] })] }), discount > 0 && _jsxs("div", { className: "flex justify-between text-emerald-600", children: [_jsx("span", { children: "Discount" }), _jsxs("span", { children: ["-\u20B9", discount] })] })] }), _jsxs("div", { className: "flex justify-between font-semibold text-ink text-base border-t border-line pt-2", children: [_jsx("span", { children: "Total" }), _jsxs("span", { children: ["\u20B9", total] })] }), _jsx(Button, { className: "w-full", onClick: submit, children: "Continue to payment" })] })] })] }));
}
//# sourceMappingURL=PassengerDetails.js.map