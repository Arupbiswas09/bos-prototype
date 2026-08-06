'use client';

import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { X } from 'lucide-react';
import { useEffect, type ReactNode } from 'react';

import { cn } from '@/lib/cn';

/**
 * Right sheet — create/edit/convert flows (workbook screen-first actions).
 */
export function Sheet({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  wide?: boolean;
}) {
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-overlay flex justify-end">
          <motion.button
            type="button"
            aria-label="Close"
            className="absolute inset-0 bg-paper-scrim"
            onClick={onClose}
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="sheet-title"
            className={cn(
              'relative z-10 flex h-full w-full flex-col bg-paper-0 shadow-3',
              'border-l border-line-1',
              wide ? 'max-w-lg' : 'max-w-md',
            )}
            initial={reduce ? false : { x: 24, opacity: 0.96 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 32, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
          >
            <header className="flex items-start justify-between gap-3 border-b border-line-1 px-5 py-4">
              <div className="min-w-0">
                <h2 id="sheet-title" className="text-title font-semi text-ink-1">
                  {title}
                </h2>
                {description ? (
                  <p className="mt-1 text-label text-ink-2">{description}</p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="press inline-flex size-8 items-center justify-center rounded-1 text-ink-3 hover-only:bg-paper-2 hover-only:text-ink-1"
                aria-label="Close sheet"
              >
                <X className="size-4" strokeWidth={1.75} />
              </button>
            </header>
            <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
            {footer ? (
              <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-line-1 px-5 py-3">
                {footer}
              </footer>
            ) : null}
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
}

export function Field({
  id,
  label,
  hint,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="mb-4">
      <label htmlFor={id} className="mb-1.5 block text-micro font-medium text-ink-2">
        {label}
      </label>
      {children}
      {hint ? <p className="mt-1 text-micro text-ink-4">{hint}</p> : null}
    </div>
  );
}

export function TextInput({
  id,
  value,
  onChange,
  placeholder,
  type = 'text',
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <input
      id={id}
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="h-control-md w-full rounded-1 border border-line-2 bg-paper-0 px-3 text-label text-ink-1 outline-none placeholder:text-ink-4 focus-visible:border-accent focus-visible:shadow-[0_0_0_3px_var(--accent-tint)]"
    />
  );
}

export function TextArea({
  id,
  value,
  onChange,
  placeholder,
  rows = 3,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <textarea
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      className="w-full resize-y rounded-1 border border-line-2 bg-paper-0 px-3 py-2 text-label text-ink-1 outline-none placeholder:text-ink-4 focus-visible:border-accent focus-visible:shadow-[0_0_0_3px_var(--accent-tint)]"
    />
  );
}

export function SelectField({
  id,
  value,
  onChange,
  options,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  options: { id: string; label: string }[];
}) {
  return (
    <select
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-control-md w-full rounded-1 border border-line-2 bg-paper-0 px-3 text-label text-ink-1 outline-none focus-visible:border-accent focus-visible:shadow-[0_0_0_3px_var(--accent-tint)]"
    >
      {options.map((o) => (
        <option key={o.id} value={o.id}>
          {o.label}
        </option>
      ))}
    </select>
  );
}
