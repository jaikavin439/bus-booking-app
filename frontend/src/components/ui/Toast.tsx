import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { CheckCircle2, XCircle, Info, X } from "lucide-react";

interface ToastItem { id: number; message: string; type: "success" | "error" | "info"; }
interface ToastCtx { show: (message: string, type?: ToastItem["type"]) => void; }

const Ctx = createContext<ToastCtx | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const show = useCallback((message: string, type: ToastItem["type"] = "info") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  }, []);

  return (
    <Ctx.Provider value={{ show }}>
      {children}
      <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 w-[calc(100%-2rem)] max-w-sm">
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className={`flex items-start gap-2 rounded-xl border px-4 py-3 shadow-lg bg-white animate-[fadein_.2s_ease-out] ${
              t.type === "success" ? "border-emerald-200" : t.type === "error" ? "border-red-200" : "border-navy-700/20"
            }`}
          >
            {t.type === "success" && <CheckCircle2 size={18} className="text-emerald-600 mt-0.5 shrink-0" />}
            {t.type === "error" && <XCircle size={18} className="text-red-600 mt-0.5 shrink-0" />}
            {t.type === "info" && <Info size={18} className="text-navy-700 mt-0.5 shrink-0" />}
            <p className="text-sm text-ink flex-1">{t.message}</p>
            <button
              onClick={() => setToasts((ts) => ts.filter((x) => x.id !== t.id))}
              className="text-ink-soft hover:text-ink focus-ring rounded"
              aria-label="Dismiss notification"
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}

export function useToast() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
