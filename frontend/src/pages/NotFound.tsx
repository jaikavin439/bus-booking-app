import { Link } from "react-router-dom";
import { BusFront } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center text-center py-24 px-6">
      <BusFront size={40} className="text-ink-soft mb-4" />
      <h1 className="font-display font-bold text-2xl text-ink mb-2">Page not found</h1>
      <p className="text-sm text-ink-soft mb-5">The page you're looking for doesn't exist or has moved.</p>
      <Link to="/" className="text-sm font-semibold text-navy-700 hover:underline">Back to home</Link>
    </div>
  );
}
