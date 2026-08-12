import { Link } from "react-router-dom";
import { Wifi, ShieldCheck, Clock, BadgePercent, Star, ChevronDown } from "lucide-react";
import { useState } from "react";
import { SearchWidget } from "../components/home/SearchWidget";
import { POPULAR_ROUTES } from "../services/mockData";

const OFFERS = [
  { code: "FIRSTBUS", title: "20% off your first ride", desc: "New users save on their first booking, up to ₹150." },
  { code: "SAVE100", title: "Flat ₹100 off", desc: "On bookings above ₹800, any route." },
  { code: "WELCOME50", title: "₹50 welcome bonus", desc: "For bookings above ₹200." },
];

const REVIEWS = [
  { name: "Meera Krishnan", rating: 5, text: "Booking took under a minute and the seat map matched exactly what I got on the bus." },
  { name: "Arvind S.", rating: 4, text: "Cancelled a trip last minute and the refund breakdown was clear upfront — no surprises." },
  { name: "Divya R.", rating: 5, text: "Compared four operators on price and boarding point in one screen. Very convenient." },
];

const FAQS = [
  { q: "How far in advance can I book a ticket?", a: "You can book tickets as soon as an operator opens a schedule — typically 30 to 60 days before departure." },
  { q: "Can I change my boarding point after booking?", a: "Boarding points can't be changed after payment, but you can cancel and rebook subject to the cancellation policy." },
  { q: "What happens if my seat lock expires?", a: "Seats are held for 10 minutes while you complete payment. If it expires, the seat is released and you'll need to reselect it." },
  { q: "How do refunds work?", a: "Refunds follow a sliding scale based on how close to departure you cancel, shown before you confirm cancellation." },
];

export default function Home() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div>
      <section className="relative bg-navy-950 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-[0.15]" style={{
          backgroundImage: "radial-gradient(circle at 20% 20%, #F5A623 0, transparent 35%), radial-gradient(circle at 80% 60%, #2A3D6B 0, transparent 45%)",
        }} />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-14 pb-24 sm:pt-20 sm:pb-32">
          <p className="font-mono text-amber-400 text-xs tracking-widest uppercase mb-3">South India · 8 cities · 4 operators</p>
          <h1 className="font-display font-bold text-4xl sm:text-5xl leading-tight max-w-xl mb-8">
            Book your bus ticket in under a minute.
          </h1>
          <SearchWidget />
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
        <h2 className="font-display font-bold text-2xl text-ink mb-6">Popular routes</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {POPULAR_ROUTES.map((r) => (
            <Link
              key={`${r.source}-${r.destination}`}
              to={`/search?from=${r.source}&to=${r.destination}&date=${new Date().toISOString().slice(0, 10)}`}
              className="flex items-center justify-between rounded-xl border border-line bg-white px-4 py-3.5 hover:border-navy-700/40 hover:shadow-sm transition-all focus-ring"
            >
              <span className="text-sm font-semibold text-ink">{r.source} → {r.destination}</span>
              <span className="text-xs text-ink-soft font-mono">→</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-paper-dim py-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <h2 className="font-display font-bold text-2xl text-ink mb-6 flex items-center gap-2">
            <BadgePercent className="text-amber-500" size={22} /> Best offers
          </h2>
          <div className="grid sm:grid-cols-3 gap-4">
            {OFFERS.map((o) => (
              <div key={o.code} className="bg-white rounded-2xl border border-line border-dashed p-5 relative">
                <span className="font-mono text-xs font-bold text-amber-600 bg-amber-500/10 px-2 py-1 rounded">{o.code}</span>
                <h3 className="font-display font-semibold text-ink mt-3 mb-1">{o.title}</h3>
                <p className="text-sm text-ink-soft">{o.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
        <h2 className="font-display font-bold text-2xl text-ink mb-8">Why choose BusGo</h2>
        <div className="grid sm:grid-cols-3 gap-8">
          <div>
            <ShieldCheck className="text-navy-700 mb-3" size={26} />
            <h3 className="font-display font-semibold text-ink mb-1">Verified operators</h3>
            <p className="text-sm text-ink-soft">Every operator on the platform is rated by real passengers after each trip.</p>
          </div>
          <div>
            <Clock className="text-navy-700 mb-3" size={26} />
            <h3 className="font-display font-semibold text-ink mb-1">Live seat availability</h3>
            <p className="text-sm text-ink-soft">Seats lock the moment you select them, so you never lose a spot to a double booking.</p>
          </div>
          <div>
            <Wifi className="text-navy-700 mb-3" size={26} />
            <h3 className="font-display font-semibold text-ink mb-1">Clear amenities</h3>
            <p className="text-sm text-ink-soft">See WiFi, charging points and blanket availability before you choose a bus.</p>
          </div>
        </div>
      </section>

      <section className="bg-navy-950 text-white py-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <h2 className="font-display font-bold text-2xl mb-8">What passengers say</h2>
          <div className="grid sm:grid-cols-3 gap-5">
            {REVIEWS.map((r) => (
              <div key={r.name} className="bg-white/5 rounded-2xl p-5 border border-white/10">
                <div className="flex gap-0.5 mb-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={14} className={i < r.rating ? "fill-amber-400 text-amber-400" : "text-white/20"} />
                  ))}
                </div>
                <p className="text-sm text-white/80 mb-3">"{r.text}"</p>
                <p className="text-xs font-semibold text-white/60">{r.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
        <h2 className="font-display font-bold text-2xl text-ink mb-6">Frequently asked questions</h2>
        <div className="divide-y divide-line border-t border-b border-line">
          {FAQS.map((f, i) => (
            <div key={f.q}>
              <button
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="w-full flex items-center justify-between py-4 text-left focus-ring"
                aria-expanded={openFaq === i}
              >
                <span className="font-semibold text-sm text-ink pr-4">{f.q}</span>
                <ChevronDown size={18} className={`shrink-0 text-ink-soft transition-transform ${openFaq === i ? "rotate-180" : ""}`} />
              </button>
              {openFaq === i && <p className="text-sm text-ink-soft pb-4 pr-8">{f.a}</p>}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
