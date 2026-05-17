import { useState, useCallback, useEffect } from "react";

export interface Toast {
  id: string;
  title: string;
  description?: string;
  variant?: "default" | "destructive";
  duration?: number;
}

let toasts: Toast[] = [];
let listeners: ((t: Toast[]) => void)[] = [];

function emit() { listeners.forEach(l => l([...toasts])); }

export function addToast(t: Omit<Toast, "id">) {
  const id    = Math.random().toString(36).slice(2);
  const toast = { ...t, id, duration: t.duration ?? 4000 };
  toasts      = [toast, ...toasts].slice(0, 5);
  emit();
  setTimeout(() => { toasts = toasts.filter(x => x.id !== id); emit(); }, toast.duration);
}

export function useToast() {
  const toast = useCallback((t: Omit<Toast, "id">) => addToast(t), []);
  return { toast };
}

export function Toaster() {
  const [items, setItems] = useState<Toast[]>([]);

  useEffect(() => {
    listeners.push(setItems);
    return () => { listeners = listeners.filter(l => l !== setItems); };
  }, []);

  if (items.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[9999] flex flex-col gap-2 w-80">
      {items.map(t => (
        <div key={t.id}
          className={`fadein rounded-xl border px-4 py-3.5 shadow-card-lg text-[13px] ${
            t.variant === "destructive"
              ? "bg-white border-red-200 text-red-700"
              : "bg-white border-slate-200 text-slate-800"
          }`}>
          <p className="font-600">{t.title}</p>
          {t.description && <p className="text-[12px] text-slate-500 mt-0.5">{t.description}</p>}
        </div>
      ))}
    </div>
  );
}
