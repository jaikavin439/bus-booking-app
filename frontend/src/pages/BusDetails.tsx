import { useEffect, useState } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import { Star, MapPin, Wifi, BatteryCharging, Droplets, Layers, Lightbulb, DoorOpen, Satellite, ShieldCheck } from "lucide-react";
import type { Schedule, Amenity } from "../types";
import * as api from "../services/mockApi";
import { Spinner, Badge, Button } from "../components/ui/primitives";

const AMENITY_ICON: Record<Amenity, React.ReactNode> = {
  "WiFi": <Wifi size={15} />,
  "Charging Point": <BatteryCharging size={15} />,
  "Water Bottle": <Droplets size={15} />,
  "Blanket": <Layers size={15} />,
  "Pillow": <Layers size={15} />,
  "Reading Light": <Lightbulb size={15} />,
  "Emergency Exit": <DoorOpen size={15} />,
  "GPS Tracking": <Satellite size={15} />,
};

const TABS = ["Overview", "Amenities", "Boarding Points", "Dropping Points", "Reviews", "Cancellation Policy"] as const;

export default function BusDetails() {
  const { scheduleId } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const from = params.get("from") || "";
  const to = params.get("to") || "";
  const date = params.get("date") || "";

  const [schedule, setSchedule] = useState<Schedule | null>(null);
  const [tab, setTab] = useState<(typeof TABS)[number]>("Overview");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!scheduleId) return;
    setLoading(true);
    api.getSchedule(scheduleId).then(setSchedule).catch((e) => setError(e.message)).finally(() => setLoading(false));
  }, [scheduleId]);

  if (loading) return <div className="flex justify-center py-24"><Spinner size={28} /></div>;
  if (error || !schedule) return <div className="max-w-3xl mx-auto px-4 py-16 text-center text-ink-soft">{error || "Bus not found."}</div>;

  const route = api.getRoute(schedule.routeId);
  const lowestPrice = Math.min(...schedule.seats.map((s) => s.price));

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="bg-white rounded-2xl border border-line p-5 sm:p-6 mb-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display font-bold text-2xl text-ink mb-1">{schedule.busName}</h1>
            <div className="flex items-center gap-2 text-sm text-ink-soft flex-wrap">
              <Badge>{schedule.busType}</Badge>
              <Badge>{schedule.singleMultiAxle}</Badge>
              <span className="flex items-center gap-1"><Star size={13} className="fill-amber-400 text-amber-400" />{schedule.rating} ({schedule.reviewCount})</span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-display font-bold text-ink">₹{lowestPrice}<span className="text-sm font-normal text-ink-soft"> onwards</span></p>
            <p className={`text-xs font-medium ${schedule.availableSeats <= 5 ? "text-red-600" : "text-emerald-600"}`}>{schedule.availableSeats} seats available</p>
          </div>
        </div>

        <div className="flex items-center gap-6 sm:gap-10 mt-5 pt-5 border-t border-line font-mono">
          <div>
            <p className="text-lg font-semibold text-ink">{schedule.departureTime}</p>
            <p className="text-xs text-ink-soft">{from}</p>
          </div>
          <div className="flex-1 text-center text-xs text-ink-soft">{Math.floor(schedule.durationMins / 60)}h {schedule.durationMins % 60}m</div>
          <div>
            <p className="text-lg font-semibold text-ink">{schedule.arrivalTime}</p>
            <p className="text-xs text-ink-soft">{to}</p>
          </div>
        </div>

        <Button className="w-full sm:w-auto mt-5" onClick={() => navigate(`/seats/${schedule.id}?from=${from}&to=${to}&date=${date}`)}>
          Select Seats
        </Button>
      </div>

      <div className="bg-white rounded-2xl border border-line overflow-hidden">
        <div className="flex overflow-x-auto border-b border-line">
          {TABS.map((t) => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-4 py-3 text-sm font-semibold whitespace-nowrap focus-ring ${tab === t ? "text-navy-950 border-b-2 border-amber-500" : "text-ink-soft"}`}>
              {t}
            </button>
          ))}
        </div>

        <div className="p-5 sm:p-6">
          {tab === "Overview" && (
            <div className="space-y-3 text-sm text-ink-soft">
              <p><span className="font-semibold text-ink">Operator:</span> {api.getOperator(schedule.operatorId)?.name}</p>
              <p><span className="font-semibold text-ink">Route distance:</span> {route?.distanceKm} km</p>
              <p><span className="font-semibold text-ink">Bus type:</span> {schedule.busType} · {schedule.singleMultiAxle}</p>
              <p className="flex items-center gap-1.5"><ShieldCheck size={15} className="text-emerald-600" /> Verified operator on BusGo since 2021.</p>
            </div>
          )}
          {tab === "Amenities" && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {schedule.amenities.map((a) => (
                <div key={a} className="flex items-center gap-2 text-sm text-ink bg-paper-dim rounded-lg px-3 py-2.5">
                  {AMENITY_ICON[a]} {a}
                </div>
              ))}
            </div>
          )}
          {tab === "Boarding Points" && (
            <ul className="space-y-3">
              {route?.boardingPoints.map((p) => (
                <li key={p.id} className="flex items-start gap-2 text-sm">
                  <MapPin size={15} className="text-navy-700 mt-0.5 shrink-0" />
                  <div><span className="font-semibold text-ink">{p.time} — {p.name}</span><p className="text-ink-soft text-xs">{p.landmark}</p></div>
                </li>
              ))}
            </ul>
          )}
          {tab === "Dropping Points" && (
            <ul className="space-y-3">
              {route?.droppingPoints.map((p) => (
                <li key={p.id} className="flex items-start gap-2 text-sm">
                  <MapPin size={15} className="text-navy-700 mt-0.5 shrink-0" />
                  <div><span className="font-semibold text-ink">{p.time} — {p.name}</span><p className="text-ink-soft text-xs">{p.landmark}</p></div>
                </li>
              ))}
            </ul>
          )}
          {tab === "Reviews" && (
            <div className="space-y-4">
              {schedule.reviews.map((r) => (
                <div key={r.id} className="border-b border-line pb-4 last:border-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-sm text-ink">{r.author}</span>
                    <span className="flex items-center gap-0.5 text-xs text-amber-600"><Star size={12} className="fill-amber-400 text-amber-400" />{r.rating}</span>
                    <span className="text-xs text-ink-soft">· {r.date}</span>
                  </div>
                  <p className="text-sm text-ink-soft">{r.comment}</p>
                </div>
              ))}
            </div>
          )}
          {tab === "Cancellation Policy" && (
            <ul className="space-y-2 text-sm">
              {schedule.cancellationPolicy.map((p) => (
                <li key={p.hoursBefore} className="flex justify-between border-b border-line py-2 last:border-0">
                  <span className="text-ink-soft">{p.hoursBefore > 0 ? `${p.hoursBefore}+ hours before departure` : "Less than 12 hours before departure"}</span>
                  <span className="font-semibold text-ink">{p.refundPercent}% refund</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
