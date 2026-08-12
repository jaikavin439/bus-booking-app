import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import { CheckCircle2, Download, Printer, Mail, Bus } from "lucide-react";
import type { Booking } from "../types";
import * as api from "../services/mockApi";
import { useToast } from "../components/ui/Toast";
import { Button, Spinner, Card } from "../components/ui/primitives";

export default function Confirmation() {
  const { bookingId } = useParams();
  const { show } = useToast();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!bookingId) return;
    api.getBooking(bookingId).then(setBooking).finally(() => setLoading(false));
  }, [bookingId]);

  if (loading) return <div className="flex justify-center py-24"><Spinner size={28} /></div>;
  if (!booking) return <div className="text-center py-24 text-ink-soft">Booking not found.</div>;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 print:py-0">
      <div className="flex flex-col items-center text-center mb-6 print:hidden">
        <CheckCircle2 size={44} className="text-emerald-600 mb-2" />
        <h1 className="font-display font-bold text-2xl text-ink">Booking confirmed</h1>
        <p className="text-sm text-ink-soft">A copy has been emailed to {booking.passengers[0]?.email}</p>
      </div>

      <Card className="p-0 overflow-hidden">
        <div className="bg-navy-950 text-white p-5 flex items-center justify-between">
          <div>
            <p className="text-xs text-white/60 font-mono">BOOKING ID</p>
            <p className="font-mono font-bold text-lg tracking-wide">{booking.id}</p>
          </div>
          <Bus size={26} className="text-amber-400" />
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between font-mono">
            <div>
              <p className="text-xl font-bold text-ink">{booking.departureTime}</p>
              <p className="text-xs text-ink-soft">{booking.source}</p>
            </div>
            <div className="flex-1 text-center text-xs text-ink-soft px-3">{booking.busName}</div>
            <div className="text-right">
              <p className="text-xl font-bold text-ink">{booking.arrivalTime}</p>
              <p className="text-xs text-ink-soft">{booking.destination}</p>
            </div>
          </div>

          <div className="ticket-notch-left ticket-notch-right border-t-2 border-dashed border-line" />

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div><p className="text-ink-soft text-xs">Date</p><p className="font-semibold text-ink">{booking.date}</p></div>
            <div><p className="text-ink-soft text-xs">Bus type</p><p className="font-semibold text-ink">{booking.busType}</p></div>
            <div><p className="text-ink-soft text-xs">Seats</p><p className="font-semibold text-ink font-mono">{booking.seats.join(", ")}</p></div>
            <div><p className="text-ink-soft text-xs">Boarding point</p><p className="font-semibold text-ink">{booking.boardingPoint}</p></div>
            <div><p className="text-ink-soft text-xs">Dropping point</p><p className="font-semibold text-ink">{booking.droppingPoint}</p></div>
            <div><p className="text-ink-soft text-xs">Total paid</p><p className="font-semibold text-ink">₹{booking.total}</p></div>
          </div>

          <div>
            <p className="text-ink-soft text-xs mb-2">Passengers</p>
            <div className="space-y-1.5">
              {booking.passengers.map((p) => (
                <div key={p.seatId} className="flex justify-between text-sm">
                  <span className="text-ink">{p.name} <span className="text-ink-soft">({p.age}, {p.gender})</span></span>
                  <span className="font-mono text-ink-soft">Seat {p.seatNumber}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-center pt-2">
            <QRCodeSVG value={booking.id} size={110} bgColor="transparent" fgColor="#14181F" />
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-3 gap-2 mt-5 print:hidden">
        <Button variant="outline" onClick={() => window.print()}><Printer size={15} /> Print</Button>
        <Button variant="outline" onClick={() => window.print()}><Download size={15} /> Download</Button>
        <Button variant="outline" onClick={() => show("Ticket emailed (simulated).", "success")}><Mail size={15} /> Email</Button>
      </div>

      <Link to="/my-bookings" className="block text-center text-sm font-semibold text-navy-700 hover:underline mt-5 print:hidden">
        View in My Bookings
      </Link>
    </div>
  );
}
