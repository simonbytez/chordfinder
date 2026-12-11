import Link from "next/link";
import { ArrowLeft } from "lucide-react";

/** A green exit-number sign. */
export function ExitSign({ n, size = "md", done = false }: { n: number | string; size?: "sm" | "md" | "lg"; done?: boolean }) {
  const dims = { sm: "min-w-9 px-1.5 py-0.5", md: "min-w-12 px-2 py-1", lg: "min-w-16 px-3 py-1.5" }[size];
  const num = { sm: "text-sm", md: "text-xl", lg: "text-3xl" }[size];
  return (
    <span
      className={`inline-flex shrink-0 flex-col items-center rounded-md border-2 border-white text-white shadow-[0_0_0_2px_var(--sign)] ${done ? "bg-good shadow-[0_0_0_2px_var(--good)]" : "bg-sign"} ${dims}`}
      aria-hidden
    >
      <span className="text-[0.5rem] font-extrabold leading-tight tracking-[0.2em]">EXIT</span>
      <span className={`font-mono font-bold leading-none ${num}`}>{n}</span>
    </span>
  );
}

export function Ring({ pct, size = 56, stroke = 6, color = "var(--sign)", children }: { pct: number; size?: number; stroke?: number; color?: string; children?: React.ReactNode }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const p = Math.max(0, Math.min(1, pct));
  return (
    <span className="relative inline-grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--line)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeDasharray={c}
          strokeDashoffset={c * (1 - p)}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset .6s ease" }}
        />
      </svg>
      <span className="absolute inset-0 grid place-items-center">{children}</span>
    </span>
  );
}

export function Bar({ pct, color = "var(--sign)", className = "" }: { pct: number; color?: string; className?: string }) {
  return (
    <span className={`block h-2 overflow-hidden rounded-full bg-line ${className}`}>
      <span className="block h-full rounded-full transition-[width] duration-500" style={{ width: `${Math.round(Math.max(0, Math.min(1, pct)) * 100)}%`, background: color }} />
    </span>
  );
}

export function PageHeader({ title, kicker, children, back }: { title: React.ReactNode; kicker?: React.ReactNode; children?: React.ReactNode; back?: { href: string; label: string } }) {
  return (
    <div className="mb-6">
      {back && (
        <Link href={back.href} className="no-print mb-3 inline-flex items-center gap-1 text-sm font-bold text-muted hover:text-sign">
          <ArrowLeft className="h-4 w-4" /> {back.label}
        </Link>
      )}
      {kicker && <div className="mb-1 text-xs font-extrabold uppercase tracking-[0.18em] text-sign">{kicker}</div>}
      <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">{title}</h1>
      {children && <div className="mt-2 max-w-2xl text-[1.05rem] leading-relaxed text-muted">{children}</div>}
    </div>
  );
}

export function Page({ children, narrow = false }: { children: React.ReactNode; narrow?: boolean }) {
  return <div className={`mx-auto px-4 py-6 sm:py-10 ${narrow ? "max-w-3xl" : "max-w-6xl"}`}>{children}</div>;
}

export const btn = {
  primary:
    "inline-flex items-center justify-center gap-2 rounded-xl bg-sign px-5 py-3 font-extrabold text-white shadow-sm transition hover:brightness-110 active:translate-y-px disabled:opacity-40",
  amber:
    "inline-flex items-center justify-center gap-2 rounded-xl bg-amber px-5 py-3 font-extrabold text-road shadow-sm transition hover:brightness-105 active:translate-y-px disabled:opacity-40",
  ghost:
    "inline-flex items-center justify-center gap-2 rounded-xl border-2 border-line bg-card px-5 py-3 font-bold text-ink transition hover:border-sign/50 active:translate-y-px disabled:opacity-40",
};

/** Placeholder while a page's content streams in. */
export function PageLoading() {
  return (
    <div className="mx-auto max-w-3xl animate-pulse px-4 py-10" aria-busy="true" aria-label="Loading">
      <div className="h-4 w-32 rounded bg-line" />
      <div className="mt-4 h-10 w-3/4 rounded-lg bg-line" />
      <div className="mt-3 h-5 w-full rounded bg-line/70" />
      <div className="mt-2 h-5 w-5/6 rounded bg-line/70" />
      <div className="mt-8 h-40 rounded-2xl bg-line/60" />
    </div>
  );
}
