import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { TicketX, Download, Eye, X } from "lucide-react";
import type { Booking, BookingStatus } from "../types";
import * as api from "../services/mockApi";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/ui/Toast";
import { Badge, Button, Card, EmptyState, Spinner } from "../components/ui/primitives";

const TABS: { key: BookingStatus; label: string }[] = [
  { key: "UPCOMING", label: "Upcoming" },
  { key: "COMPLETED", label: "Completed" },
  { key: "CANCELLED", label: "Cancelled" },
];

function statusTone(s: BookingStatus) {
  return s === "UPCOMING" ? "amber" : s === "COMPLETED" ? "green" : "red";
}

export default function MyBookings() {
  const { user } = useAuth();
  const { show } = useToast();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<BookingStatus>("UPCOMING");
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [cancelling, setCancelling] = useState(false);

  function load() {
    if (!user) return;
    setLoading(true);
    api.getMyBookings(user.id).then(setBookings).finally(() => setLoading(false));
  }

  useEffect(load, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!user) {
    return <EmptyState title="Log in to view your bookings" message="Sign in to see your upcoming, completed and cancelled trips." action={<Link to="/login" className="text-sm font-semibold text-navy-700 hover:underline">Log in</Link>} />;
  }

  const filtered = bookings.filter((b) => b.status === tab);
  const refundPreview = cancelTarget ? api.previewRefund(cancelTarget) : null;

  async function confirmCancel() {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await api.cancelBooking(cancelTarget.id);
      show("Booking cancelled. Refund has been initiated.", "success");
      setCancelTarget(null);
      load();
    } catch (e: any) {
      show(e.message || "Could not cancel this booking.", "error");
    } finally {
      setCancelling(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="font-display font-bold text-xl text-ink mb-5">My bookings</h1>

      <div className="flex gap-1 mb-6 border-b border-line">
        {TABS.map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`px-4 py-2.5 text-sm font-semibold focus-ring ${tab === t.key ? "text-navy-950 border-b-2 border-amber-500" : "text-ink-soft"}`}>
            {t.label} {bookings.filter((b) => b.status === t.key).length > 0 && `(${bookings.filter((b) => b.status === t.key).length})`}
          </button>
        ))}
      </div>

      {loading && <div className="flex justify-center py-16"><Spinner size={26} /></div>}

      {!loading && filtered.length === 0 && (
        <EmptyState icon={<TicketX size={36} />} title={`No ${tab.toLowerCase()} bookings`} message="Bookings you make will show up here." action={<Link to="/search" className="text-sm font-semibold text-navy-700 hover:underline">Search buses</Link>} />
      )}

      <div className="space-y-4">
        {filtered.map((b) => (
          <Card key={b.id} className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
              <div>
                <p className="font-mono text-xs text-ink-soft">{b.id}</p>
                <h3 className="font-display font-semibold text-ink">{b.busName}</h3>
                <p className="text-sm text-ink-soft">{b.source} → {b.destination} · {b.date} · {b.departureTime}</p>
              </div>
              <Badge tone={statusTone(b.status)}>{b.status}</Badge>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
              <div className="text-ink-soft">
                Seats <span className="font-mono text-ink font-semibold">{b.seats.join(", ")}</span> · Amount <span className="font-semibold text-ink">₹{b.total}</span>
              </div>
              <div className="flex gap-2">
                <Link to={`/confirmation/${b.id}`}><Button size="sm" variant="outline"><Eye size={14} /> View</Button></Link>
                <Button size="sm" variant="outline" onClick={() => window.print()}><Download size={14} /> Download</Button>
                {b.status === "UPCOMING" && (
                  <Button size="sm" variant="danger" onClick={() => setCancelTarget(b)}><X size={14} /> Cancel</Button>
                )}
              </div>
            </div>
            {b.status === "CANCELLED" && b.refundAmount !== undefined && (
              <p className="text-xs text-ink-soft mt-2">Refund of ₹{b.refundAmount} initiated on {b.cancelledAt?.slice(0, 10)}.</p>
            )}
          </Card>
        ))}
      </div>

      {cancelTarget && refundPreview && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
          <Card className="max-w-sm w-full p-6">
            <h3 className="font-display font-semibold text-lg text-ink mb-2">Cancel this booking?</h3>
            <p className="text-sm text-ink-soft mb-4">{cancelTarget.id} · {cancelTarget.source} → {cancelTarget.destination} on {cancelTarget.date}</p>
            <div className="bg-paper-dim rounded-lg p-3 text-sm mb-5">
              <div className="flex justify-between mb-1"><span className="text-ink-soft">Amount paid</span><span className="font-semibold text-ink">₹{cancelTarget.total}</span></div>
              <div className="flex justify-between"><span className="text-ink-soft">Refund ({refundPreview.percent}%)</span><span className="font-semibold text-emerald-600">₹{refundPreview.amount}</span></div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setCancelTarget(null)}>Keep booking</Button>
              <Button variant="danger" className="flex-1" onClick={confirmCancel} disabled={cancelling}>{cancelling ? "Cancelling…" : "Confirm cancel"}</Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
