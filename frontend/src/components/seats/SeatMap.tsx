import type { Seat } from "../../types";

function seatClasses(state: Seat["state"], isMine: boolean) {
  if (state === "BOOKED") return "bg-seat-booked text-white/70 cursor-not-allowed";
  if (state === "LOCKED" && !isMine) return "bg-navy-600/40 text-white/70 cursor-not-allowed";
  if (state === "SELECTED" || (state === "LOCKED" && isMine)) return "bg-amber-500 text-navy-950 border-amber-600";
  if (state === "LADIES") return "bg-seat-ladies text-white border-pink-300";
  return "bg-white text-ink border-line hover:border-navy-700";
}

function Seat({ seat, onClick, isMine }: { seat: Seat; onClick: () => void; isMine: boolean }) {
  const disabled = seat.state === "BOOKED" || (seat.state === "LOCKED" && !isMine);
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-label={`Seat ${seat.number}, ${seat.state.toLowerCase()}, price rupees ${seat.price}`}
      aria-pressed={seat.state === "SELECTED"}
      className={`w-11 h-11 sm:w-12 sm:h-12 rounded-lg border text-xs font-mono font-semibold grid place-items-center transition-colors focus-ring ${seatClasses(seat.state, isMine)}`}
      title={`${seat.number} · ₹${seat.price}${seat.state === "LADIES" ? " · Ladies" : ""}`}
    >
      {seat.number}
    </button>
  );
}

export function SeatMap({ seats, deck, onToggle, myLockId }: {
  seats: Seat[];
  deck: "LOWER" | "UPPER";
  onToggle: (seat: Seat) => void;
  myLockId: string;
}) {
  const deckSeats = seats.filter((s) => s.deck === deck);
  const rows = Array.from(new Set(deckSeats.map((s) => s.row))).sort((a, b) => a - b);

  return (
    <div className="bg-paper-dim rounded-2xl p-4 sm:p-5">
      <div className="flex items-center gap-2 mb-4 text-xs font-semibold text-ink-soft">
        <span className="px-2 py-1 rounded bg-navy-950 text-white">🚍 Driver</span>
        <span>{deck === "LOWER" ? "Lower deck" : "Upper deck"}</span>
      </div>
      <div className="space-y-2">
        {rows.map((r) => {
          const rowSeats = deckSeats.filter((s) => s.row === r).sort((a, b) => a.col - b.col);
          const left = rowSeats.filter((s) => s.col <= 2);
          const right = rowSeats.filter((s) => s.col > 2);
          return (
            <div key={r} className="flex items-center gap-4 sm:gap-8">
              <div className="flex gap-2">
                {left.map((s) => (
                  <Seat key={s.id} seat={s} isMine={s.lockedBy === myLockId} onClick={() => onToggle(s)} />
                ))}
              </div>
              <div className="flex gap-2">
                {right.map((s) => (
                  <Seat key={s.id} seat={s} isMine={s.lockedBy === myLockId} onClick={() => onToggle(s)} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function SeatLegend() {
  const items: { label: string; cls: string }[] = [
    { label: "Available", cls: "bg-white border border-line" },
    { label: "Selected", cls: "bg-amber-500" },
    { label: "Booked", cls: "bg-seat-booked" },
    { label: "Ladies", cls: "bg-seat-ladies" },
  ];
  return (
    <div className="flex flex-wrap gap-4 text-xs text-ink-soft">
      {items.map((i) => (
        <span key={i.label} className="flex items-center gap-1.5">
          <span className={`w-4 h-4 rounded ${i.cls}`} /> {i.label}
        </span>
      ))}
    </div>
  );
}
