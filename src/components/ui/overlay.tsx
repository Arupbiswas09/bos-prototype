"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";
import { IconButton } from "./button";

const overlayClass =
  "fixed inset-0 z-50 bg-[rgb(var(--overlay))]/35 backdrop-blur-[2px] data-[state=open]:animate-fade-in dark:bg-black/60";

export function Modal({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  width = "md",
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  title: string;
  description?: string;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  width?: "sm" | "md" | "lg" | "xl";
}) {
  const w = { sm: "max-w-sm", md: "max-w-md", lg: "max-w-xl", xl: "max-w-3xl" }[width];
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className={overlayClass} />
        <DialogPrimitive.Content
          className={cn(
            "fixed left-1/2 top-1/2 z-50 w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-line bg-surface shadow-xl data-[state=open]:animate-scale-in",
            w,
          )}
        >
          <div className="flex items-start gap-3 px-5 pb-3 pt-4">
            <div className="min-w-0 flex-1">
              <DialogPrimitive.Title className="font-display text-md font-semibold tracking-[-0.014em] text-ink">
                {title}
              </DialogPrimitive.Title>
              {description && (
                <DialogPrimitive.Description className="mt-0.5 text-xs text-ink-muted">
                  {description}
                </DialogPrimitive.Description>
              )}
            </div>
            <DialogPrimitive.Close asChild>
              <IconButton label="Close" size="sm">
                <X />
              </IconButton>
            </DialogPrimitive.Close>
          </div>
          {children && <div className="max-h-[65vh] overflow-y-auto px-5 pb-4">{children}</div>}
          {footer && (
            <div className="flex items-center justify-end gap-2 border-t border-line-faint bg-surface-subtle px-5 py-3">
              {footer}
            </div>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

/** Right-hand drawer. Record peeks, filters, the assistant. */
export function Drawer({
  open,
  onOpenChange,
  title,
  subtitle,
  children,
  footer,
  width = 420,
  side = "right",
  flush,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  width?: number;
  side?: "right" | "left";
  /** Hand scrolling to the child instead of scrolling the drawer body — used
   *  by surfaces that pin their own composer or footer to the bottom. */
  flush?: boolean;
}) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className={overlayClass} />
        <DialogPrimitive.Content
          style={{ width }}
          className={cn(
            "fixed bottom-2 top-2 z-50 flex max-w-[calc(100vw-1rem)] flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-xl",
            side === "right" ? "right-2 data-[state=open]:animate-slide-left" : "left-2",
          )}
        >
          <div className="flex items-start gap-3 border-b border-line-faint px-4 py-3">
            <div className="min-w-0 flex-1">
              <DialogPrimitive.Title className="truncate font-display text-md font-semibold tracking-[-0.014em] text-ink">
                {title}
              </DialogPrimitive.Title>
              {subtitle && <div className="mt-0.5 text-xs text-ink-muted">{subtitle}</div>}
            </div>
            <DialogPrimitive.Close asChild>
              <IconButton label="Close" size="sm">
                <X />
              </IconButton>
            </DialogPrimitive.Close>
          </div>
          <div className={cn("min-h-0 flex-1", flush ? "flex flex-col" : "overflow-y-auto")}>
            {children}
          </div>
          {footer && (
            <div className="flex items-center gap-2 border-t border-line-faint bg-surface-subtle px-4 py-3">
              {footer}
            </div>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
  compact,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center",
        compact ? "gap-1.5 py-8" : "gap-2 py-16",
        className,
      )}
    >
      {icon && (
        <div className="mb-1 flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface-subtle text-ink-faint [&_svg]:h-[18px] [&_svg]:w-[18px]">
          {icon}
        </div>
      )}
      <p className="text-sm font-medium text-ink">{title}</p>
      {description && <p className="max-w-xs text-xs leading-relaxed text-ink-muted">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
