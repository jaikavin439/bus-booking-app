import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from "react";

export function Button({
  variant = "primary", size = "md", className = "", children, ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "outline" | "ghost" | "danger"; size?: "sm" | "md" | "lg" }) {
  const base = "inline-flex items-center justify-center gap-2 font-semibold rounded-lg transition-colors focus-ring disabled:opacity-50 disabled:cursor-not-allowed";
  const variants: Record<string, string> = {
    primary: "bg-amber-500 text-navy-950 hover:bg-amber-400",
    secondary: "bg-navy-900 text-white hover:bg-navy-800",
    outline: "border border-navy-700/30 text-navy-900 hover:bg-navy-900/5",
    ghost: "text-navy-900 hover:bg-navy-900/5",
    danger: "bg-red-600 text-white hover:bg-red-700",
  };
  const sizes: Record<string, string> = { sm: "text-sm px-3 py-1.5", md: "text-sm px-4 py-2.5", lg: "text-base px-6 py-3" };
  return (
    <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {children}
    </button>
  );
}

export function Input({ label, error, hint, className = "", ...props }: InputHTMLAttributes<HTMLInputElement> & { label?: string; error?: string; hint?: string }) {
  return (
    <label className="block">
      {label && <span className="block text-sm font-medium text-ink mb-1.5">{label}</span>}
      <input
        className={`w-full rounded-lg border px-3.5 py-2.5 text-sm bg-white focus-ring outline-none transition-colors ${
          error ? "border-red-400" : "border-line focus:border-navy-600"
        } ${className}`}
        {...props}
      />
      {hint && !error && <span className="block text-xs text-ink-soft mt-1">{hint}</span>}
      {error && <span className="block text-xs text-red-600 mt-1">{error}</span>}
    </label>
  );
}

export function Select({ label, error, className = "", children, ...props }: SelectHTMLAttributes<HTMLSelectElement> & { label?: string; error?: string }) {
  return (
    <label className="block">
      {label && <span className="block text-sm font-medium text-ink mb-1.5">{label}</span>}
      <select
        className={`w-full rounded-lg border px-3.5 py-2.5 text-sm bg-white focus-ring outline-none transition-colors ${
          error ? "border-red-400" : "border-line focus:border-navy-600"
        } ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && <span className="block text-xs text-red-600 mt-1">{error}</span>}
    </label>
  );
}

export function Card({ className = "", children }: { className?: string; children: ReactNode }) {
  return <div className={`bg-white rounded-2xl border border-line ${className}`}>{children}</div>;
}

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "amber" | "green" | "red" }) {
  const tones: Record<string, string> = {
    neutral: "bg-navy-900/5 text-navy-800",
    amber: "bg-amber-500/15 text-amber-600",
    green: "bg-emerald-500/10 text-emerald-700",
    red: "bg-red-500/10 text-red-700",
  };
  return <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${tones[tone]}`}>{children}</span>;
}

export function Spinner({ size = 20 }: { size?: number }) {
  return (
    <svg className="animate-spin text-current" width={size} height={size} viewBox="0 0 24 24" fill="none" aria-label="Loading">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );
}

export function EmptyState({ icon, title, message, action }: { icon?: ReactNode; title: string; message: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center text-center py-16 px-6">
      {icon && <div className="mb-4 text-ink-soft">{icon}</div>}
      <h3 className="font-display font-semibold text-lg text-ink mb-1">{title}</h3>
      <p className="text-sm text-ink-soft max-w-sm mb-4">{message}</p>
      {action}
    </div>
  );
}
