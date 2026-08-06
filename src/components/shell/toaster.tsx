"use client";

import { CheckCircle2, CircleAlert, Info } from "lucide-react";
import { cn } from "@/lib/cn";
import { useToasts } from "@/components/workspace-provider";

export function Toaster() {
  const toasts = useToasts();
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-4 left-1/2 z-[60] flex w-max max-w-[92vw] -translate-x-1/2 flex-col items-center gap-2"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className={cn(
            "pointer-events-auto flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-medium shadow-lg animate-fade-up",
            t.tone === "success" && "border-success-border bg-success-soft text-success-ink",
            t.tone === "danger" && "border-danger-border bg-danger-soft text-danger-ink",
            t.tone === "default" && "border-line bg-surface text-ink",
          )}
        >
          {t.tone === "success" && <CheckCircle2 className="h-3.5 w-3.5" />}
          {t.tone === "danger" && <CircleAlert className="h-3.5 w-3.5" />}
          {t.tone === "default" && <Info className="h-3.5 w-3.5 text-ink-muted" />}
          {t.message}
        </div>
      ))}
    </div>
  );
}
