import { useEffect, useState, useCallback } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import { Clock } from "lucide-react";
import type { Schedule, Seat } from "../types";
import * as api from "../services/mockApi";
import { useAuth } from "../context/AuthContext";
import { useBookingFlow } from "../context/BookingFlowContext";
import { useToast } from "../components/ui/Toast";
import { SeatMap, SeatLegend } from "../components/seats/SeatMap";
import { Spinner, Button, Select } from "../components/ui/primitives";

export default function SeatSelection() {
  const { scheduleId } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { show } = useToast();
  const flow = useBookingFlow();

  const from = params.get("from") || "";
  const to = params.get("to") || "";
  const date = params.get("date") || "";

  const [schedule, setSchedule] = useState<Schedule | null>(null);
  const [selected, setSelected] = useState<Seat[]>([]);
  const [loading, setLoading] = useState(true);
  const [boarding, setBoarding] = useState("");
  const [dropping, setDropping] = useState("");
  const [remaining, setRemaining] = useState<number | null>(null);
  const [locking, setLocking] = useState(false);

  const load = useCallback(() => {
    if (!scheduleId) return;
    setLoading(true);
    api.getSchedule(scheduleId).then((s) => {
      setSchedule(s);
      const route = api.getRoute(s.routeId);
      if (route) {
        setBoarding(route.boardingPoints[0]?.name || "");
        setDropping(route.droppingPoints[0]?.name || "");
      }
    }).finally(() => setLoading(false));
  }, [scheduleId]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (!flow.lockExpiresAt) { setRemaining(null); return; }
    const tick = () => {
      const left = Math.max(0, Math.round((flow.lockExpiresAt! - Date.now()) / 1000));
      setRemaining(left);
      if (left <= 0) {
        show("Your seat hold expired. Please reselect your seats.", "error");
        setSelected([]);
        flow.setLockExpiresAt(null);
        load();
      }
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [flow.lockExpiresAt]); // eslint-disable-line react-hooks/exhaustive-deps

  async function toggleSeat(seat: Seat) {
    if (!user) {
      show("Please log in to select seats.", "info");
      navigate(`/login?redirect=/seats/${scheduleId}?from=${from}%26to=${to}%26date=${date}`);
      return;
    }
    if (seat.state === "BOOKED" || (seat.state === "LOCKED" && seat.lockedBy !== user.id)) return;

    const already = selected.find((s) => s.id === seat.id);
    if (already) {
      const next = selected.filter((s) => s.id !== seat.id);
      setSelected(next);
      if (schedule) {
        await api.releaseSeats(schedule.id, [seat.number], user.id).catch(() => {});
        setSchedule({ ...schedule, seats: schedule.seats.map((s) => s.id === seat.id ? { ...s, state: "AVAILABLE", lockedBy: undefined, lockedUntil: undefined } : s) });
      }
      if (next.length === 0) flow.setLockExpiresAt(null);
      return;
    }
    if (selected.length >= 6) { show("You can select up to 6 seats per booking.", "info"); return; }
    if (!schedule) return;

    setLocking(true);
    try {
      const res = await api.lockSeats(schedule.id, [seat.number], user.id);
      const lockedSeat = res.seats[0];
      setSelected((prev) => [...prev, lockedSeat]);
      setSchedule({ ...schedule, seats: schedule.seats.map((s) => s.id === seat.id ? lockedSeat : s) });
      flow.setLockExpiresAt(res.lockedUntil);
    } catch (e: any) {
      show(e.message || "Could not select this seat.", "error");
      load();
    } finally {
      setLocking(false);
    }
  }

  function proceed() {
    if (!schedule) return;
    if (selected.length === 0) { show("Please select at least one seat.", "error"); return; }
    flow.setSchedule(schedule);
    flow.setSelectedSeats(selected);
    flow.setBoardingPoint(boarding);
    flow.setDroppingPoint(dropping);
    navigate(`/passengers?from=${from}&to=${to}&date=${date}`);
  }

  if (loading) return <div className="flex justify-center py-24"><Spinner size={28} /></div>;
  if (!schedule) return <div className="text-center py-24 text-ink-soft">Bus not found.</div>;

  const route = api.getRoute(schedule.routeId);
  const total = selected.reduce((sum, s) => sum + s.price, 0);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
        <div>
          <h1 className="font-display font-bold text-xl text-ink">{schedule.busName}</h1>
          <p className="text-sm text-ink-soft">{from} → {to} · {schedule.departureTime} · {date}</p>
        </div>
        {remaining !== null && (
          <span className={`flex items-center gap-1.5 text-sm font-mono font-semibold px-3 py-1.5 rounded-lg ${remaining < 60 ? "bg-red-50 text-red-600" : "bg-amber-500/10 text-amber-700"}`}>
            <Clock size={14} /> Seats held: {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, "0")}
          </span>
        )}
      </div>

      <div className="grid lg:grid-cols-[1fr_320px] gap-6">
        <div className="space-y-5">
          <SeatLegend />
          <div className="grid sm:grid-cols-2 gap-4">
            <SeatMap seats={schedule.seats} deck="LOWER" onToggle={toggleSeat} myLockId={user?.id || ""} />
            {schedule.seats.some((s) => s.deck === "UPPER") && (
              <SeatMap seats={schedule.seats} deck="UPPER" onToggle={toggleSeat} myLockId={user?.id || ""} />
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-line p-5 h-fit sticky top-20 space-y-4">
          <Select label="Boarding point" value={boarding} onChange={(e) => setBoarding(e.target.value)}>
            {route?.boardingPoints.map((p) => <option key={p.id} value={p.name}>{p.time} — {p.name}</option>)}
          </Select>
          <Select label="Dropping point" value={dropping} onChange={(e) => setDropping(e.target.value)}>
            {route?.droppingPoints.map((p) => <option key={p.id} value={p.name}>{p.time} — {p.name}</option>)}
          </Select>

          <div className="border-t border-line pt-4">
            <p className="text-sm font-semibold text-ink mb-1">Selected seats</p>
            <p className="font-mono text-sm text-ink-soft mb-2">{selected.length ? selected.map((s) => s.number).join(", ") : "None yet"}</p>
            <div className="flex justify-between text-sm text-ink-soft mb-1">
              <span>Seat price</span><span>₹{total || 0}</span>
            </div>
            <div className="flex justify-between font-semibold text-ink text-base border-t border-line pt-2 mt-2">
              <span>Total</span><span>₹{total || 0}</span>
            </div>
          </div>

          <Button className="w-full" disabled={selected.length === 0 || locking} onClick={proceed}>
            Continue
          </Button>
        </div>
      </div>
    </div>
  );
}
