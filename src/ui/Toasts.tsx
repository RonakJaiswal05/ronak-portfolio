"use client";

import { Trophy } from "lucide-react";
import { useEffect } from "react";
import { audio } from "@/lib/audio";
import { type Toast, useOrbit } from "@/lib/store";

function ToastItem({ toast }: { toast: Toast }) {
  const dismiss = useOrbit((s) => s.dismissToast);
  useEffect(() => {
    audio.cue("achievement");
    const id = setTimeout(() => dismiss(toast.id), 5200);
    return () => clearTimeout(id);
  }, [toast.id, dismiss]);
  return (
    <li className="glass brackets flex items-start gap-3 px-4 py-3 motion-safe:animate-[toast-in_600ms_var(--ease-out-expo)_both]">
      <Trophy aria-hidden className="mt-0.5 size-4 shrink-0 text-amber" />
      <div>
        <p className="text-sm font-medium text-bone">
          <span className="sr-only">Achievement unlocked: </span>
          {toast.title}
        </p>
        <p className="mt-0.5 text-xs text-bone/70">{toast.body}</p>
      </div>
    </li>
  );
}

/** Achievement toasts, announced politely to screen readers. */
export function Toasts() {
  const toasts = useOrbit((s) => s.toasts);
  return (
    <ol
      aria-live="polite"
      className="pointer-events-none fixed top-20 left-1/2 z-40 flex w-[min(360px,calc(100vw-2rem))] -translate-x-1/2 flex-col gap-2"
    >
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} />
      ))}
    </ol>
  );
}
