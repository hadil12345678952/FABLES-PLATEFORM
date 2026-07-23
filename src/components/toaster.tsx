"use client";
import { createContext, useContext, useState, ReactNode } from "react";

type Toast = { id: number; type: "success" | "error" | "info"; message: string };
const ToastContext = createContext<{ push: (t: Omit<Toast, "id">) => void } | null>(null);

export function useToast() {
  const c = useContext(ToastContext);
  if (!c) {
    // Fallback to console if context unavailable (SSR safety)
    return { push: (t: Omit<Toast, "id">) => console.log(t.message) };
  }
  return c;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const push = (t: Omit<Toast, "id">) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { ...t, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((x) => x.id !== id));
    }, 4000);
  };

  return (
    <ToastContext.Provider value={{ push }}>
      {children}
      <div className="fixed top-4 right-4 z-[100] space-y-2 max-w-sm pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pop rounded-xl shadow-lg px-4 py-3 text-white font-semibold pointer-events-auto ${
              t.type === "success"
                ? "bg-gradient-to-r from-emerald-500 to-teal-600"
                : t.type === "error"
                ? "bg-gradient-to-r from-rose-500 to-red-600"
                : "bg-gradient-to-r from-indigo-500 to-purple-600"
            }`}
          >
            {t.type === "success" && "✅ "}
            {t.type === "error" && "❌ "}
            {t.type === "info" && "ℹ️ "}
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
