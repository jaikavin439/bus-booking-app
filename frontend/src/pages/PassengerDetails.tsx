import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Tag, X } from "lucide-react";
import type { Passenger } from "../types";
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

  const [passengers, setPassengers] = useState<Passenger[]>([]);
  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    if (!flow.schedule || flow.selectedSeats.length === 0) {
      navigate("/search");
      return;
    }
    setPassengers(
      flow.selectedSeats.map((s) => ({ seatId: s.id, seatNumber: s.number, name: "", age: "", gender: "" as const, phone: "", email: "" }))
    );
  }, [flow.schedule]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!flow.schedule) return null;

  const baseFare = flow.selectedSeats.reduce((sum, s) => sum + s.price, 0);
  const taxes = Math.round(baseFare * TAX_RATE);
  const discount = flow.appliedCoupon?.discount || 0;
  const total = Math.max(0, baseFare + taxes + CONVENIENCE_FEE - discount);

  function updatePassenger(i: number, patch: Partial<Passenger>) {
    setPassengers((prev) => prev.map((p, idx) => (idx === i ? { ...p, ...patch } : p)));
  }

  function validate() {
    const errs: Record<string, string> = {};
    passengers.forEach((p, i) => {
      if (!p.name.trim()) errs[`name-${i}`] = "Name is required.";
      const age = Number(p.age);
      if (!p.age || isNaN(age) || age < 1 || age > 110) errs[`age-${i}`] = "Enter a valid age.";
      if (!p.gender) errs[`gender-${i}`] = "Select gender.";
      if (!/^[6-9]\d{9}$/.test(p.phone.trim())) errs[`phone-${i}`] = "Enter a valid 10-digit phone number.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email.trim())) errs[`email-${i}`] = "Enter a valid email address.";
    });
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function applyCoupon() {
    if (!couponInput.trim()) return;
    setApplying(true);
    setCouponError("");
    try {
      const res = await api.validateCoupon(couponInput.trim(), baseFare + taxes + CONVENIENCE_FEE);
      flow.setAppliedCoupon(res);
      show(`Coupon ${res.coupon.code} applied — you saved ₹${res.discount}.`, "success");
    } catch (e: any) {
      setCouponError(e.message || "Invalid coupon.");
    } finally {
      setApplying(false);
    }
  }

  function submit() {
    if (!validate()) { show("Please fix the highlighted fields.", "error"); return; }
    flow.setPassengers(passengers);
    navigate(`/payment?from=${from}&to=${to}&date=${date}`);
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="font-display font-bold text-xl text-ink mb-1">Passenger details</h1>
      <p className="text-sm text-ink-soft mb-6">{flow.schedule.busName} · {from} → {to} · {date} · Seats {flow.selectedSeats.map(s=>s.number).join(", ")}</p>

      <div className="grid lg:grid-cols-[1fr_320px] gap-6">
        <div className="space-y-4">
          {passengers.map((p, i) => (
            <Card key={p.seatId} className="p-5">
              <p className="font-mono text-xs font-semibold text-amber-600 mb-3">SEAT {p.seatNumber}</p>
              <div className="grid sm:grid-cols-2 gap-4">
                <Input label="Full name" value={p.name} onChange={(e) => updatePassenger(i, { name: e.target.value })} error={errors[`name-${i}`]} />
                <Input label="Age" type="number" value={p.age} onChange={(e) => updatePassenger(i, { age: e.target.value })} error={errors[`age-${i}`]} />
                <Select label="Gender" value={p.gender} onChange={(e) => updatePassenger(i, { gender: e.target.value as Passenger["gender"] })} error={errors[`gender-${i}`]}>
                  <option value="">Select</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </Select>
                <Input label="Phone number" value={p.phone} onChange={(e) => updatePassenger(i, { phone: e.target.value })} error={errors[`phone-${i}`]} placeholder="9876543210" />
                <Input label="Email" type="email" className="sm:col-span-2" value={p.email} onChange={(e) => updatePassenger(i, { email: e.target.value })} error={errors[`email-${i}`]} />
              </div>
            </Card>
          ))}

          <Card className="p-5">
            <p className="text-sm font-semibold text-ink mb-2 flex items-center gap-1.5"><Tag size={15} /> Have a coupon?</p>
            {flow.appliedCoupon ? (
              <div className="flex items-center justify-between bg-emerald-50 text-emerald-700 rounded-lg px-3 py-2 text-sm">
                <span className="font-mono font-semibold">{flow.appliedCoupon.coupon.code} applied — ₹{flow.appliedCoupon.discount} off</span>
                <button onClick={() => { flow.setAppliedCoupon(null); setCouponInput(""); }} aria-label="Remove coupon" className="focus-ring rounded"><X size={16} /></button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Input placeholder="e.g. FIRSTBUS" value={couponInput} onChange={(e) => setCouponInput(e.target.value.toUpperCase())} error={couponError} className="flex-1" />
                <Button variant="outline" onClick={applyCoupon} disabled={applying}>{applying ? "Checking…" : "Apply"}</Button>
              </div>
            )}
            <p className="text-xs text-ink-soft mt-2">Try FIRSTBUS, SAVE100 or WELCOME50.</p>
          </Card>
        </div>

        <Card className="p-5 h-fit sticky top-20 space-y-3">
          <p className="font-display font-semibold text-ink">Booking summary</p>
          <div className="text-sm space-y-1.5 text-ink-soft">
            <div className="flex justify-between"><span>Base fare</span><span>₹{baseFare}</span></div>
            <div className="flex justify-between"><span>Taxes</span><span>₹{taxes}</span></div>
            <div className="flex justify-between"><span>Convenience fee</span><span>₹{CONVENIENCE_FEE}</span></div>
            {discount > 0 && <div className="flex justify-between text-emerald-600"><span>Discount</span><span>-₹{discount}</span></div>}
          </div>
          <div className="flex justify-between font-semibold text-ink text-base border-t border-line pt-2">
            <span>Total</span><span>₹{total}</span>
          </div>
          <Button className="w-full" onClick={submit}>Continue to payment</Button>
        </Card>
      </div>
    </div>
  );
}
