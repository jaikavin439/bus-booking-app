import { useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Smartphone, CreditCard, Landmark, Wallet, ShieldCheck } from "lucide-react";
import type { PaymentMethod } from "../types";
import * as api from "../services/mockApi";
import { useAuth } from "../context/AuthContext";
import { useBookingFlow } from "../context/BookingFlowContext";
import { useToast } from "../components/ui/Toast";
import { Button, Input, Card, Spinner } from "../components/ui/primitives";

const TAX_RATE = 0.05;
const CONVENIENCE_FEE = 29;
const METHODS: { key: PaymentMethod; label: string; icon: React.ReactNode }[] = [
  { key: "UPI", label: "UPI", icon: <Smartphone size={17} /> },
  { key: "Credit Card", label: "Credit Card", icon: <CreditCard size={17} /> },
  { key: "Debit Card", label: "Debit Card", icon: <CreditCard size={17} /> },
  { key: "Net Banking", label: "Net Banking", icon: <Landmark size={17} /> },
  { key: "Wallet", label: "Wallet", icon: <Wallet size={17} /> },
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

  const [method, setMethod] = useState<PaymentMethod>("UPI");
  const [upiId, setUpiId] = useState("");
  const [status, setStatus] = useState<"idle" | "processing" | "failed">("idle");

  if (!flow.schedule || !user) { navigate("/search"); return null; }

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
        userId: user!.id,
        schedule: flow.schedule!,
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
    } catch (e: any) {
      setStatus("failed");
      show(e.message || "Something went wrong while processing payment.", "error");
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="font-display font-bold text-xl text-ink mb-1">Payment</h1>
      <p className="text-sm text-ink-soft mb-6">{from} → {to} · {date} · Seats {flow.selectedSeats.map((s) => s.number).join(", ")}</p>

      <div className="grid sm:grid-cols-[1fr_260px] gap-6">
        <Card className="p-5">
          {status === "processing" ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3 text-navy-700">
              <Spinner size={32} />
              <p className="text-sm font-medium">Processing your payment…</p>
              <p className="text-xs text-ink-soft">Do not close this window.</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-5">
                {METHODS.map((m) => (
                  <button key={m.key} onClick={() => setMethod(m.key)}
                    className={`flex flex-col items-center gap-1.5 py-3 rounded-xl border text-xs font-semibold focus-ring ${
                      method === m.key ? "border-navy-950 bg-navy-950 text-white" : "border-line text-ink-soft"
                    }`}>
                    {m.icon} {m.label}
                  </button>
                ))}
              </div>

              {method === "UPI" && (
                <Input label="UPI ID" placeholder="yourname@upi" value={upiId} onChange={(e) => setUpiId(e.target.value)} hint="This is a simulated payment — no money is transferred." />
              )}
              {(method === "Credit Card" || method === "Debit Card") && (
                <div className="grid sm:grid-cols-2 gap-4">
                  <Input label="Card number" placeholder="4242 4242 4242 4242" className="sm:col-span-2" />
                  <Input label="Expiry" placeholder="MM/YY" />
                  <Input label="CVV" placeholder="123" type="password" maxLength={3} />
                </div>
              )}
              {method === "Net Banking" && (
                <Input label="Select bank" placeholder="State Bank of India" />
              )}
              {method === "Wallet" && (
                <Input label="Registered mobile number" placeholder="9876543210" />
              )}

              {status === "failed" && (
                <p className="text-sm text-red-600 mt-3" role="alert">Your last payment attempt failed. Please retry.</p>
              )}

              <Button className="w-full mt-5" onClick={pay}>Pay ₹{total}</Button>
              <p className="flex items-center gap-1.5 justify-center text-xs text-ink-soft mt-3">
                <ShieldCheck size={13} /> Payments are simulated for this demo — no real charges occur.
              </p>
            </>
          )}
        </Card>

        <Card className="p-5 h-fit space-y-2">
          <p className="font-display font-semibold text-ink mb-1">Amount payable</p>
          <div className="text-sm text-ink-soft space-y-1">
            <div className="flex justify-between"><span>Base fare</span><span>₹{baseFare}</span></div>
            <div className="flex justify-between"><span>Taxes</span><span>₹{taxes}</span></div>
            <div className="flex justify-between"><span>Convenience fee</span><span>₹{CONVENIENCE_FEE}</span></div>
            {discount > 0 && <div className="flex justify-between text-emerald-600"><span>Discount</span><span>-₹{discount}</span></div>}
          </div>
          <div className="flex justify-between font-semibold text-ink text-base border-t border-line pt-2">
            <span>Total</span><span>₹{total}</span>
          </div>
        </Card>
      </div>
    </div>
  );
}
