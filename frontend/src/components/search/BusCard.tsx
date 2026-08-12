import { Link } from "react-router-dom";
import { Star, Wifi, BatteryCharging, Users } from "lucide-react";
import type { Schedule } from "../../types";
import { getOperator } from "../../services/mockApi";

export function BusCard({ schedule, from, to, date }: { schedule: Schedule; from: string; to: string; date: string }) {
  const operator = getOperator(schedule.operatorId);
  const lowestPrice = Math.min(...schedule.seats.map((s) => s.price));

  return (
    <div className="bg-white rounded-2xl border border-line p-4 sm:p-5 hover:shadow-md hover:border-navy-700/30 transition-all">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-display font-semibold text-ink">{schedule.busName}</h3>
            <span className="text-xs font-medium text-ink-soft bg-navy-900/5 px-2 py-0.5 rounded-full">{schedule.busType}</span>
          </div>
          <div className="flex items-center gap-1 text-xs text-ink-soft mt-1">
            <Star size={12} className="fill-amber-400 text-amber-400" />
            <span className="font-semibold text-ink">{schedule.rating}</span>
            <span>({schedule.reviewCount} reviews) · {operator?.name}</span>
          </div>
        </div>

        <div className="flex items-center gap-4 sm:gap-6 font-mono text-sm shrink-0">
          <div>
            <p className="font-semibold text-ink">{schedule.departureTime}</p>
            <p className="text-xs text-ink-soft">{from}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-ink-soft">{Math.floor(schedule.durationMins / 60)}h {schedule.durationMins % 60}m</p>
            <div className="w-16 h-px bg-line my-1 relative">
              <span className="absolute right-0 -top-1 text-ink-soft">→</span>
            </div>
          </div>
          <div>
            <p className="font-semibold text-ink">{schedule.arrivalTime}</p>
            <p className="text-xs text-ink-soft">{to}</p>
          </div>
        </div>

        <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-1 sm:w-32 shrink-0">
          <p className="font-display font-bold text-lg text-ink">₹{lowestPrice}</p>
          <p className={`text-xs font-medium ${schedule.availableSeats <= 5 ? "text-red-600" : "text-emerald-600"}`}>
            {schedule.availableSeats} seats left
          </p>
        </div>

        <Link
          to={`/bus/${schedule.id}?from=${from}&to=${to}&date=${date}`}
          className="shrink-0 text-center px-5 py-2.5 rounded-lg bg-navy-950 text-white text-sm font-semibold hover:bg-navy-800 focus-ring"
        >
          View Seats
        </Link>
      </div>

      <div className="flex items-center gap-3 mt-3 pt-3 border-t border-dashed border-line text-xs text-ink-soft">
        {schedule.amenities.slice(0, 4).map((a) => (
          <span key={a} className="flex items-center gap-1">
            {a === "WiFi" ? <Wifi size={12} /> : a === "Charging Point" ? <BatteryCharging size={12} /> : <Users size={12} />}
            {a}
          </span>
        ))}
        {schedule.amenities.length > 4 && <span>+{schedule.amenities.length - 4} more</span>}
      </div>
    </div>
  );
}
