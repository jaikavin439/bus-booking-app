import { Bus, Share2, MessageCircle, AtSign } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-navy-950 text-white/70 mt-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-2 md:grid-cols-4 gap-8">
        <div className="col-span-2 md:col-span-1">
          <div className="flex items-center gap-2 font-display font-bold text-lg text-white mb-3">
            <span className="grid place-items-center w-8 h-8 rounded-lg bg-amber-500 text-navy-950">
              <Bus size={18} />
            </span>
            BusGo
          </div>
          <p className="text-sm">Book intercity bus tickets across South India — fast, simple, reliable.</p>
          <div className="flex gap-3 mt-4">
            <a href="#" aria-label="Share" className="hover:text-white focus-ring rounded"><Share2 size={18} /></a>
            <a href="#" aria-label="Message us" className="hover:text-white focus-ring rounded"><MessageCircle size={18} /></a>
            <a href="#" aria-label="Contact" className="hover:text-white focus-ring rounded"><AtSign size={18} /></a>
          </div>
        </div>
        <div>
          <h4 className="text-white font-semibold text-sm mb-3">Company</h4>
          <ul className="space-y-2 text-sm">
            <li><a href="#" className="hover:text-white">About us</a></li>
            <li><a href="#" className="hover:text-white">Careers</a></li>
            <li><a href="#" className="hover:text-white">Press</a></li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold text-sm mb-3">Support</h4>
          <ul className="space-y-2 text-sm">
            <li><a href="/help" className="hover:text-white">Help centre</a></li>
            <li><a href="#" className="hover:text-white">Cancellation policy</a></li>
            <li><a href="#" className="hover:text-white">Contact us</a></li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold text-sm mb-3">Legal</h4>
          <ul className="space-y-2 text-sm">
            <li><a href="#" className="hover:text-white">Terms of service</a></li>
            <li><a href="#" className="hover:text-white">Privacy policy</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs">
        © 2026 BusGo. Demo application — no real payments are processed.
      </div>
    </footer>
  );
}
