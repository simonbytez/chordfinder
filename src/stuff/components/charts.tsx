"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { DAY, showDay } from "@stuff/lib/dates";
import { money, shortMoney } from "@stuff/lib/money";
import { ticks, type Point, type Slice } from "@stuff/lib/stats";
import { Card } from "./ui";

/** A card holding a chart, which can be read as a table instead. */
export function ChartCard({ title, table, children, className }: { title: string; table: { head: string[]; rows: (string | number)[][] }; children: React.ReactNode; className?: string }) {
  const [asTable, setAsTable] = useState(false);
  return (
    <Card className={`flex flex-col ${className ?? ""}`}>
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 className="font-display text-lg font-bold">{title}</h2>
        <button type="button" className="no-print rounded text-sm font-semibold text-muted hover:text-ink" onClick={() => setAsTable(!asTable)}>{asTable ? "Show the chart" : "Show as a table"}</button>
      </div>
      {asTable ? (
        <div className="max-h-80 overflow-auto">
          <table className="w-full text-left">
            <thead className="text-sm text-muted"><tr>{table.head.map((h, i) => <th key={h} className={`py-1.5 font-semibold ${i ? "text-right" : ""}`}>{h}</th>)}</tr></thead>
            <tbody>{table.rows.map((r, n) => <tr key={n} className="border-t border-line">{r.map((c, i) => <td key={i} className={`py-1.5 ${i ? "text-right tabular-nums" : ""}`}>{c}</td>)}</tr>)}</tbody>
          </table>
        </div>
      ) : children}
    </Card>
  );
}

function useSize() {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  useEffect(() => {
    if (!ref.current) return;
    const watch = new ResizeObserver(([e]) => setSize({ width: Math.round(e.contentRect.width), height: Math.round(e.contentRect.height) }));
    watch.observe(ref.current);
    return () => watch.disconnect();
  }, []);
  return [ref, size] as const;
}

/** One amount over time. Point at it, or focus it and use the arrow keys, to read a day. */
export function LineChart({ points, currency, label, small = false }: { points: Point[]; currency: string; label: string; small?: boolean }) {
  const [box, { width, height }] = useSize();
  const [on, setOn] = useState<number | null>(null);
  const marks = ticks(Math.max(...points.map((p) => p.total)), small ? 2 : 4);
  const top = marks[marks.length - 1];
  const left = Math.max(...marks.map((m) => shortMoney(m, currency).length)) * 7.2 + 10;
  const plot = { l: left, r: width - 8, t: 8, b: height - 24 };
  const from = points[0].at;
  const span = points[points.length - 1].at - from;
  const x = (i: number) => plot.l + (plot.r - plot.l) * (span ? (points[i].at - from) / span : i / Math.max(1, points.length - 1));
  const y = (n: number) => plot.b - (plot.b - plot.t) * (n / top);
  const line = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.total).toFixed(1)}`).join("");
  const end = points.length - 1;
  const shown = on === null ? null : Math.min(on, end);
  const day = (at: number) => new Date(at).toLocaleDateString(undefined, span > 300 * DAY ? { month: "short", year: "numeric" } : { month: "short", day: "numeric" });

  const point = (e: React.PointerEvent) => {
    const at = e.clientX - (box.current?.getBoundingClientRect().left ?? 0);
    let best = 0;
    for (let i = 1; i <= end; i++) if (Math.abs(x(i) - at) < Math.abs(x(best) - at)) best = i;
    setOn(best);
  };
  const keys = (e: React.KeyboardEvent) => {
    const to = { ArrowLeft: (shown ?? end) - 1, ArrowRight: (shown ?? end) + 1, Home: 0, End: end }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    setOn(Math.max(0, Math.min(end, to)));
  };

  return (
    <div ref={box} className={`relative ${small ? "h-30" : "min-h-60 flex-1"}`}>
      {width > 0 && (
        <svg width={width} height={height} role="img" tabIndex={0} className="absolute inset-0 block touch-pan-y rounded-lg select-none"
          aria-label={`${label}: ${money(points[0].total, currency)} on ${showDay(from)}, ${money(points[end].total, currency)} on ${showDay(points[end].at)}`}
          onPointerMove={point} onPointerDown={point} onPointerLeave={() => setOn(null)} onKeyDown={keys} onFocus={() => setOn((o) => o ?? end)} onBlur={() => setOn(null)}>
          {marks.map((m) => (
            <g key={m}>
              <line x1={plot.l} x2={plot.r} y1={y(m)} y2={y(m)} className="stroke-line" strokeWidth={1} />
              <text x={plot.l - 8} y={y(m)} dy="0.32em" textAnchor="end" className="fill-muted text-xs tabular-nums">{shortMoney(m, currency)}</text>
            </g>
          ))}
          <text x={plot.l} y={height - 4} className="fill-muted text-xs">{day(from)}</text>
          {day(points[end].at) !== day(from) && <text x={plot.r} y={height - 4} textAnchor="end" className="fill-muted text-xs">{day(points[end].at)}</text>}
          <path d={`${line}L${x(end)},${plot.b}L${x(0)},${plot.b}Z`} className="fill-wing opacity-10" />
          <path d={line} fill="none" className="stroke-wing" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          {shown !== null && <line x1={x(shown)} x2={x(shown)} y1={plot.t} y2={plot.b} className="stroke-muted" strokeWidth={1} />}
          <circle cx={x(shown ?? end)} cy={y(points[shown ?? end].total)} r={5} className="fill-wing stroke-card" strokeWidth={2} />
        </svg>
      )}
      {shown !== null && width > 0 && (
        <div role="status" className="pointer-events-none absolute top-0 z-10 rounded-lg bg-plume px-3 py-1.5 text-sm whitespace-nowrap text-white shadow-lg ring-1 ring-white/15"
          style={x(shown) > width / 2 ? { right: width - x(shown) + 10 } : { left: x(shown) + 10 }}>
          <strong className="block text-base">{money(points[shown].total, currency)}</strong>{showDay(points[shown].at)}
        </div>
      )}
    </div>
  );
}

/** Amounts side by side, longest first. Each bar opens the things behind it. */
export function Bars({ slices, currency, href }: { slices: Slice[]; currency: string; href: (s: Slice) => string }) {
  const [all, setAll] = useState(false);
  const most = Math.max(...slices.map((s) => s.total), 1);
  const sum = slices.reduce((n, s) => n + s.total, 0);
  const some = all || slices.length <= 9 ? slices : slices.slice(0, 8);
  return <>
    <ul className="-mx-2">
      {some.map((s) => (
        <li key={s.key}>
          <Link href={href(s)} className="group relative grid grid-cols-[minmax(5rem,9rem)_1fr_auto] items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-sunk">
            <span className="truncate" title={s.label}>{s.label}</span>
            <span className="block h-4 border-l border-line"><span className="block h-full rounded-r-[4px] bg-wing" style={{ width: s.total ? `max(2px, ${(s.total / most) * 100}%)` : 0 }} /></span>
            <span className="text-right tabular-nums">{s.total ? money(s.total, currency) : "–"}</span>
            <span className="pointer-events-none absolute bottom-full left-1/2 z-10 hidden -translate-x-1/2 rounded-lg bg-plume px-3 py-1.5 text-sm whitespace-nowrap text-white shadow-lg ring-1 ring-white/15 group-hover:block group-focus-visible:block">
              {s.count} {s.count === 1 ? "thing" : "things"}{sum > 0 && s.total > 0 && `, ${share(s.total / sum)} of the total`}
            </span>
          </Link>
        </li>
      ))}
    </ul>
    {some.length < slices.length && <button type="button" className="btn btn-quiet btn-small mt-1 -ml-3 self-start" onClick={() => setAll(true)}>Show {slices.length - some.length} more</button>}
  </>;
}

const share = (n: number) => (n < 0.01 ? "under 1%" : `${Math.round(n * 100)}%`);
