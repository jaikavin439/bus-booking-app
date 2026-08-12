import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bus, Menu, X, User, TicketCheck, LogOut } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-navy-950 text-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-display font-bold text-lg tracking-tight focus-ring rounded">
          <span className="grid place-items-center w-8 h-8 rounded-lg bg-amber-500 text-navy-950">
            <Bus size={18} />
          </span>
          BusGo
        </Link>

        <nav className="hidden md:flex items-center gap-1 text-sm font-medium">
          <Link to="/" className="px-3 py-2 rounded-lg hover:bg-white/10 focus-ring">Home</Link>
          <Link to="/search" className="px-3 py-2 rounded-lg hover:bg-white/10 focus-ring">Search Buses</Link>
          {user && <Link to="/my-bookings" className="px-3 py-2 rounded-lg hover:bg-white/10 focus-ring">My Bookings</Link>}
          <Link to="/help" className="px-3 py-2 rounded-lg hover:bg-white/10 focus-ring">Help</Link>
        </nav>

        <div className="hidden md:flex items-center gap-2">
          {user ? (
            <div className="relative">
              <button
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/10 focus-ring text-sm font-medium"
              >
                <span className="grid place-items-center w-7 h-7 rounded-full bg-amber-500 text-navy-950 text-xs font-bold">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                {user.name.split(" ")[0]}
              </button>
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white text-ink rounded-xl border border-line shadow-xl overflow-hidden">
                  <Link to="/profile" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-navy-900/5">
                    <User size={15} /> Profile
                  </Link>
                  <Link to="/my-bookings" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-navy-900/5">
                    <TicketCheck size={15} /> My Bookings
                  </Link>
                  <button
                    onClick={() => { logout(); setMenuOpen(false); navigate("/"); }}
                    className="w-full flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-red-50 text-red-600 text-left"
                  >
                    <LogOut size={15} /> Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link to="/login"><span className="px-3 py-2 rounded-lg hover:bg-white/10 focus-ring text-sm font-medium inline-block">Log in</span></Link>
              <Link to="/register">
                <span className="px-4 py-2 rounded-lg bg-amber-500 text-navy-950 text-sm font-semibold hover:bg-amber-400 focus-ring inline-block">Sign up</span>
              </Link>
            </>
          )}
        </div>

        <button className="md:hidden focus-ring rounded p-1" onClick={() => setOpen((v) => !v)} aria-label="Toggle menu">
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-white/10 px-4 py-3 flex flex-col gap-1 text-sm font-medium">
          <Link to="/" onClick={() => setOpen(false)} className="px-3 py-2.5 rounded-lg hover:bg-white/10">Home</Link>
          <Link to="/search" onClick={() => setOpen(false)} className="px-3 py-2.5 rounded-lg hover:bg-white/10">Search Buses</Link>
          {user && <Link to="/my-bookings" onClick={() => setOpen(false)} className="px-3 py-2.5 rounded-lg hover:bg-white/10">My Bookings</Link>}
          <Link to="/help" onClick={() => setOpen(false)} className="px-3 py-2.5 rounded-lg hover:bg-white/10">Help</Link>
          <div className="h-px bg-white/10 my-2" />
          {user ? (
            <>
              <Link to="/profile" onClick={() => setOpen(false)} className="px-3 py-2.5 rounded-lg hover:bg-white/10">Profile</Link>
              <button onClick={() => { logout(); setOpen(false); navigate("/"); }} className="text-left px-3 py-2.5 rounded-lg hover:bg-white/10 text-red-300">Log out</button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={() => setOpen(false)} className="px-3 py-2.5 rounded-lg hover:bg-white/10">Log in</Link>
              <Link to="/register" onClick={() => setOpen(false)} className="px-3 py-2.5 rounded-lg bg-amber-500 text-navy-950 font-semibold text-center">Sign up</Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}
