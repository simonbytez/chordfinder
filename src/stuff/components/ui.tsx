"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef } from "react";

/**
 * A dialog in the browser's own top layer, which handles focus, Escape and the
 * page behind it. With hideTitle, the contents bring their own close button.
 */
export function Dialog({ title, onClose, children, footer, kind = "modal", small = false, hideTitle = false }: {
  title: string; onClose: () => void; children: React.ReactNode; footer?: React.ReactNode;
  kind?: "modal" | "sheet"; small?: boolean; hideTitle?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const el = ref.current;
    if (el && !el.open) el.showModal();
    const { overflow } = document.documentElement.style;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = overflow;
      el?.close();
    };
  }, []);
  return (
    <dialog
      ref={ref} className={`${kind} overflow-hidden p-0`} data-small={small || undefined} aria-labelledby={id}
      onCancel={(e) => {
        // Leaving a file picker sends one of these too
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        onClose();
      }}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="flex h-full max-h-[inherit] flex-col">
        <header className={hideTitle ? "sr-only" : "flex items-center justify-between gap-3 border-b border-line px-5 py-3"}>
          <h2 id={id} className="font-display text-xl font-bold">{title}</h2>
          {!hideTitle && <IconButton label="Close" onClick={onClose}><X className="size-5" /></IconButton>}
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>
        {footer && <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-line px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">{footer}</footer>}
      </div>
    </dialog>
  );
}

export function IconButton({ label, className = "", children, ...rest }: { label: string } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" aria-label={label} title={label} className={`grid size-10 shrink-0 place-items-center rounded-lg text-muted hover:bg-sunk hover:text-ink ${className}`} {...rest}>
      {children}
    </button>
  );
}

export function Field({ label, hint, children, className = "" }: { label: string; hint?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block text-sm font-semibold">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-sm text-muted">{hint}</span>}
    </label>
  );
}

/** A few choices side by side, one of them on. */
export function Segments<T extends string>({ label, value, options, onChange, className = "" }: {
  label: string; value: T; options: readonly (readonly [T, React.ReactNode])[]; onChange: (v: T) => void; className?: string;
}) {
  const name = useId();
  return (
    <fieldset className={`inline-flex rounded-xl border border-line bg-sunk p-1 ${className}`}>
      <legend className="sr-only">{label}</legend>
      {options.map(([id, text]) => (
        <label key={id} className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold whitespace-nowrap text-muted has-checked:bg-card has-checked:text-ink has-checked:shadow-sm has-focus-visible:outline-2 has-focus-visible:outline-wing">
          <input type="radio" className="sr-only" name={name} checked={value === id} onChange={() => onChange(id)} />
          {text}
        </label>
      ))}
    </fieldset>
  );
}

export function PageTitle({ title, children, side }: { title: React.ReactNode; children?: React.ReactNode; side?: React.ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">{title}</h1>
        {children && <p className="mt-1 max-w-2xl text-muted">{children}</p>}
      </div>
      {side}
    </div>
  );
}

export function Problem({ children }: { children: React.ReactNode }) {
  return <p role="alert" className="rounded-xl bg-bad-soft px-4 py-3 text-bad">{children}</p>;
}

export function Spinner({ className = "size-4" }: { className?: string }) {
  return <span className={`inline-block animate-spin rounded-full border-2 border-current border-r-transparent ${className}`} aria-hidden />;
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`rounded-2xl border border-line bg-card p-5 ${className}`}>{children}</section>;
}
