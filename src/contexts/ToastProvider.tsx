import { useCallback, useMemo, useRef, useState, type ReactNode } from "react";
import { AlertIcon, CheckIcon } from "@/components/icons";
import { ToastContext, type ToastTone } from "./toast-context";

type ToastItem = { id: number; message: string; tone: ToastTone };

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextId = useRef(1);

  const toast = useCallback((message: string, tone: ToastTone = "success") => {
    const id = nextId.current++;
    setItems((prev) => [...prev, { id, message, tone }]);
    window.setTimeout(
      () => setItems((prev) => prev.filter((t) => t.id !== id)),
      4000,
    );
  }, []);

  const value = useMemo(() => ({ toast }), [toast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-4 right-4 z-60 flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2"
      >
        {items.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto flex animate-[fade-in_0.15s_ease-out] items-center gap-2.5 rounded-lg bg-slate-900 px-4 py-3 text-[14px] text-white shadow-lg"
          >
            {t.tone === "success" ? (
              <CheckIcon
                width={18}
                height={18}
                className="shrink-0 text-emerald-400"
              />
            ) : (
              <AlertIcon
                width={18}
                height={18}
                className="shrink-0 text-rose-400"
              />
            )}
            <span className="min-w-0 wrap-break-word">{t.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
