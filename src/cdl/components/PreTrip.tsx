"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, Gauge, Lightbulb, RotateCcw, X } from "lucide-react";
import { PRETRIP, type PreTripArea } from "@cdl/content/pretrip";
import { setCheck, useHydrated, useProgress } from "@cdl/lib/progress";
import { Bar, btn } from "./ui";

const key = (area: string, i: number) => `pretrip:${area}:${i}`;

function TruckDrawing({ selected, doneAreas, onPick }: { selected: string; doneAreas: Set<string>; onPick: (id: string) => void }) {
  const wheel = (cx: number) => (
    <g key={cx}>
      <circle cx={cx} cy={255} r={31} fill="var(--road)" />
      <circle cx={cx} cy={255} r={15} fill="var(--muted)" />
      <circle cx={cx} cy={255} r={5} fill="var(--road)" />
    </g>
  );
  return (
    <svg viewBox="0 0 1000 300" className="h-auto w-full" role="img" aria-label="Tractor-trailer with numbered inspection areas">
      {/* ground */}
      <line x1="0" y1="287" x2="1000" y2="287" stroke="var(--line)" strokeWidth="3" />
      {/* trailer */}
      <rect x="22" y="38" width="556" height="172" rx="6" fill="var(--card)" stroke="var(--ink)" strokeWidth="3" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <line key={i} x1={22 + (i + 1) * 69.5} y1="40" x2={22 + (i + 1) * 69.5} y2="208" stroke="var(--line)" strokeWidth="2" />
      ))}
      <rect x="22" y="182" width="556" height="10" fill="var(--sign)" opacity=".9" />
      <rect x="22" y="210" width="556" height="12" fill="var(--road)" />
      <rect x="40" y="222" width="70" height="8" fill="var(--road)" />
      <rect x="44" y="230" width="62" height="6" rx="2" fill="var(--amber)" />
      <rect x="22" y="50" width="8" height="14" rx="2" fill="var(--bad)" />
      <rect x="465" y="222" width="10" height="44" fill="var(--muted)" />
      <rect x="456" y="264" width="28" height="7" rx="2" fill="var(--road)" />
      {wheel(150)}
      {wheel(218)}
      {/* tractor frame, fifth wheel */}
      <rect x="500" y="226" width="445" height="14" fill="var(--road)" />
      <path d="M498 212 H560 L552 226 H506 Z" fill="var(--ink)" />
      <path d="M560 214 C 575 200 590 205 600 198" stroke="var(--bad)" strokeWidth="4" fill="none" />
      <path d="M560 219 C 578 207 592 212 604 204" stroke="var(--blue)" strokeWidth="4" fill="none" />
      {wheel(548)}
      {wheel(616)}
      {/* sleeper, cab, hood */}
      <rect x="640" y="64" width="84" height="150" rx="8" fill="var(--sign)" stroke="var(--ink)" strokeWidth="3" />
      <path d="M724 64 H776 L806 136 V214 H724 Z" fill="var(--sign)" stroke="var(--ink)" strokeWidth="3" strokeLinejoin="round" />
      <path d="M736 78 H770 L794 132 H736 Z" fill="var(--blue-soft)" stroke="var(--ink)" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M806 136 H930 Q956 138 958 168 V214 H806 Z" fill="var(--sign)" stroke="var(--ink)" strokeWidth="3" strokeLinejoin="round" />
      {[0, 1, 2, 3].map((i) => (
        <line key={i} x1="946" y1={150 + i * 12} x2="956" y2={150 + i * 12} stroke="var(--ink)" strokeWidth="2.5" />
      ))}
      <rect x="944" y="200" width="22" height="22" rx="4" fill="var(--muted)" stroke="var(--ink)" strokeWidth="2" />
      <circle cx="952" cy="178" r="6" fill="var(--amber)" />
      <rect x="712" y="22" width="10" height="70" rx="3" fill="var(--muted)" stroke="var(--ink)" strokeWidth="2" />
      <rect x="648" y="196" width="74" height="34" rx="15" fill="var(--muted)" stroke="var(--ink)" strokeWidth="2.5" />
      <rect x="760" y="140" width="8" height="40" rx="2" fill="var(--ink)" opacity=".5" />
      {wheel(852)}

      {/* hotspots */}
      {PRETRIP.map((a) => {
        const on = a.id === selected;
        const done = doneAreas.has(a.id);
        return (
          <g key={a.id} onClick={() => onPick(a.id)} className="cursor-pointer" role="button" aria-label={`${a.n}. ${a.title}`}>
            {!done && !on && (
              <circle cx={a.spot.x} cy={a.spot.y} r="22" fill="none" stroke="var(--amber)" strokeWidth="3" className="motion-safe:animate-ping" style={{ transformOrigin: `${a.spot.x}px ${a.spot.y}px`, animationDuration: "2.4s" }} />
            )}
            <circle cx={a.spot.x} cy={a.spot.y} r={on ? 27 : 22} fill={done ? "var(--good)" : on ? "var(--amber)" : "var(--road)"} stroke="#fff" strokeWidth="4" />
            <text x={a.spot.x} y={a.spot.y + 8} textAnchor="middle" fontSize="23" fontWeight="800" fill={on ? "#1c1f22" : "#fff"}>
              {a.n}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function PreTrip() {
  const p = useProgress();
  const hydrated = useHydrated();
  const [selected, setSelected] = useState(PRETRIP[0].id);
  const [quiz, setQuiz] = useState(false);
  const [revealed, setRevealed] = useState<Set<number>>(new Set());

  const isDone = (a: PreTripArea, i: number) => hydrated && !!p.checks[key(a.id, i)];
  const areaDone = (a: PreTripArea) => a.items.every((_, i) => isDone(a, i));
  const doneAreas = new Set(PRETRIP.filter(areaDone).map((a) => a.id));
  const total = PRETRIP.reduce((n, a) => n + a.items.length, 0);
  const practiced = PRETRIP.reduce((n, a) => n + a.items.filter((_, i) => isDone(a, i)).length, 0);

  const area = PRETRIP.find((a) => a.id === selected)!;
  const idx = PRETRIP.indexOf(area);

  function pick(id: string) {
    setSelected(id);
    setRevealed(new Set());
  }

  return (
    <div>
      <div className="rounded-3xl border border-line bg-card p-3 sm:p-6">
        <TruckDrawing selected={selected} doneAreas={doneAreas} onPick={pick} />
        <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1" role="tablist" aria-label="Inspection areas">
          {PRETRIP.map((a) => (
            <button
              key={a.id}
              type="button"
              role="tab"
              aria-selected={a.id === selected}
              onClick={() => pick(a.id)}
              className="flex shrink-0 items-center gap-1.5 rounded-full border-2 border-line bg-paper px-3 py-1.5 text-sm font-bold aria-selected:border-amber aria-selected:bg-amber aria-selected:text-road"
            >
              <span className={`grid h-5 w-5 place-items-center rounded-full font-mono text-[0.7rem] ${doneAreas.has(a.id) ? "bg-good text-white" : "bg-road text-white"}`}>
                {doneAreas.has(a.id) ? <Check className="h-3 w-3" /> : a.n}
              </span>
              {a.title}
            </button>
          ))}
        </div>
        <div className="mt-3 flex items-center gap-3 px-1 text-sm font-bold text-muted">
          <Bar pct={practiced / total} className="flex-1" color={practiced === total ? "var(--good)" : "var(--sign)"} />
          <span className="shrink-0 font-mono">
            {practiced}/{total} items nailed
          </span>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-sign">
            Area {area.n} of {PRETRIP.length}
          </p>
          <h2 className="text-2xl font-extrabold leading-tight sm:text-3xl">{area.title}</h2>
          <p className="text-muted">{area.where}</p>
        </div>
        <div className="inline-flex rounded-xl border-2 border-line bg-card p-1" role="group" aria-label="Mode">
          <button type="button" aria-pressed={!quiz} onClick={() => { setQuiz(false); setRevealed(new Set()); }} className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-extrabold text-muted aria-pressed:bg-sign aria-pressed:text-white">
            <Eye className="h-4 w-4" /> Learn
          </button>
          <button type="button" aria-pressed={quiz} onClick={() => { setQuiz(true); setRevealed(new Set()); }} className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-extrabold text-muted aria-pressed:bg-sign aria-pressed:text-white">
            <EyeOff className="h-4 w-4" /> Quiz me
          </button>
        </div>
      </div>

      {area.tip && (
        <p className="mt-4 flex gap-2 rounded-xl border-2 border-amber/50 bg-amber-soft p-3 text-[0.95rem] leading-snug">
          <Lightbulb className="mt-0.5 h-4 w-4 shrink-0" /> {area.tip}
        </p>
      )}
      {quiz && (
        <p className="mt-4 text-sm text-muted">
          Point at each part and say your callout out loud, then tap to check yourself. Be honest: only mark it if you said all of it.
        </p>
      )}

      <ol className="mt-4 grid gap-2">
        {area.items.map((it, i) => {
          const done = isDone(area, i);
          const shown = !quiz || revealed.has(i);
          return (
            <li key={it.part} className={`rounded-2xl border-2 bg-card p-4 transition ${done ? "border-good/40" : "border-line"}`}>
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  onClick={() => setCheck(key(area.id, i), !done)}
                  className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-md border-2 ${done ? "border-good bg-good text-white" : "border-line"}`}
                  aria-label={done ? `Unmark ${it.part}` : `Mark ${it.part} as nailed`}
                >
                  {done && <Check className="h-4 w-4" />}
                </button>
                <div className="min-w-0 flex-1">
                  <p className="font-extrabold leading-snug">{it.part}</p>
                  {shown ? (
                    <p className="mt-1 leading-relaxed text-ink/85">&ldquo;{it.say}&rdquo;</p>
                  ) : (
                    <button type="button" onClick={() => setRevealed((r) => new Set(r).add(i))} className="mt-1 text-sm font-bold text-sign hover:underline">
                      Say it, then tap to check
                    </button>
                  )}
                  {quiz && shown && !done && (
                    <div className="mt-3 flex gap-2">
                      <button type="button" onClick={() => setCheck(key(area.id, i), true)} className="inline-flex items-center gap-1 rounded-lg bg-good px-3 py-1.5 text-sm font-extrabold text-white">
                        <Check className="h-4 w-4" /> Nailed it
                      </button>
                      <button
                        type="button"
                        onClick={() => setRevealed((r) => { const n = new Set(r); n.delete(i); return n; })}
                        className="inline-flex items-center gap-1 rounded-lg border-2 border-line px-3 py-1.5 text-sm font-extrabold text-muted"
                      >
                        <X className="h-4 w-4" /> Missed some
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      {area.id === "cab" && (
        <Link href="/cdl/tools/air-brakes" className="mt-4 flex items-center gap-3 rounded-2xl bg-road p-4 text-white hover:brightness-125">
          <Gauge className="h-7 w-7 shrink-0 text-amber" />
          <span className="flex-1">
            <span className="block font-extrabold">Practice the air brake check</span>
            <span className="block text-sm text-white/75">Run it on a simulated dash with a live air gauge.</span>
          </span>
          <ArrowRight className="h-5 w-5" />
        </Link>
      )}

      <div className="mt-6 flex justify-between gap-3">
        <button type="button" onClick={() => idx > 0 && pick(PRETRIP[idx - 1].id)} disabled={idx === 0} className={btn.ghost}>
          <ArrowLeft className="h-5 w-5" /> <span className="hidden sm:inline">{idx > 0 ? PRETRIP[idx - 1].title : "Back"}</span>
        </button>
        {idx < PRETRIP.length - 1 ? (
          <button type="button" onClick={() => pick(PRETRIP[idx + 1].id)} className={btn.primary}>
            {PRETRIP[idx + 1].title} <ArrowRight className="h-5 w-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              if (!confirm("Clear every checkmark and start the walkaround over?")) return;
              PRETRIP.forEach((a) => a.items.forEach((_, i) => setCheck(key(a.id, i), false)));
              pick(PRETRIP[0].id);
            }}
            className={btn.ghost}
          >
            <RotateCcw className="h-5 w-5" /> Start over
          </button>
        )}
      </div>
    </div>
  );
}
