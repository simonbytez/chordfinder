"use client";

import { useState } from "react";
import { TruckGlyph } from "./TruckGlyph";

// Scaled from the manual's figures at 55 mph: 142 ft perception, 61 ft
// reaction, 32 ft air brake lag, 216 ft braking. The first three grow with
// speed; braking distance grows with the square of speed.
function distances(mph: number, air: boolean, wet: boolean) {
  const k = mph / 55;
  const perception = 142 * k;
  const reaction = 61 * k;
  const lag = air ? 32 * k : 0;
  const braking = 216 * k * k * (wet ? 2 : 1);
  return { perception, reaction, lag, braking, total: perception + reaction + lag + braking };
}

const SEGS = [
  { key: "perception", label: "Perception", note: "1¾ sec to see and recognize the hazard", color: "var(--amber)" },
  { key: "reaction", label: "Reaction", note: "¾ sec to get your foot on the brake", color: "var(--blue)" },
  { key: "lag", label: "Brake lag", note: "air takes about ½ sec to reach the brakes", color: "var(--muted)" },
  { key: "braking", label: "Braking", note: "grows with the square of your speed", color: "var(--bad)" },
] as const;

function Slider({ label, value, min, max, step = 1, unit, onChange }: { label: string; value: number; min: number; max: number; step?: number; unit: string; onChange: (v: number) => void }) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between">
        <span className="text-sm font-extrabold">{label}</span>
        <span className="font-mono text-2xl font-bold">
          {value}
          <span className="ml-1 text-sm text-muted">{unit}</span>
        </span>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="mt-2 w-full accent-[var(--sign)]" />
    </label>
  );
}

export function StoppingTool() {
  const [mph, setMph] = useState(55);
  const [air, setAir] = useState(true);
  const [wet, setWet] = useState(false);
  const [length, setLength] = useState(70);
  const d = distances(mph, air, wet);
  const max = distances(75, true, true).total;
  const fps = mph * 1.467;
  const half = distances(mph / 2, air, wet);
  const seconds = Math.ceil(length / 10) + (mph > 40 ? 1 : 0);

  return (
    <div className="grid gap-6">
      <section className="rounded-3xl border border-line bg-card p-5 sm:p-7">
        <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
          <Slider label="Speed" value={mph} min={15} max={75} unit="mph" onChange={setMph} />
          <div className="flex flex-wrap gap-2">
            <Toggle on={air} onClick={() => setAir((x) => !x)} label="Air brakes" />
            <Toggle on={wet} onClick={() => setWet((x) => !x)} label="Wet road" />
          </div>
        </div>

        <div className="mt-8">
          <div className="relative h-14 rounded-md bg-road">
            <div className="road-dash absolute inset-x-2 top-1/2 h-[3px] -translate-y-1/2 opacity-60" />
            <div className="absolute inset-y-2 left-0 flex" style={{ width: `${(d.total / max) * 100}%`, transition: "width .25s" }}>
              {SEGS.map((s) => (
                <div key={s.key} className="h-full transition-[flex-grow] duration-200 first:rounded-l" style={{ flexGrow: d[s.key], flexBasis: 0, background: s.color }} />
              ))}
            </div>
            <TruckGlyph className="absolute -top-6 left-0 h-8 w-12 text-amber drop-shadow" />
            <div className="absolute -top-7 h-[5.25rem] w-1 rounded bg-bad transition-[left] duration-200" style={{ left: `calc(${(d.total / max) * 100}% - 2px)` }} />
          </div>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="font-mono text-5xl font-bold tracking-tight">{Math.round(d.total)}</div>
              <div className="text-sm font-bold text-muted">feet to stop</div>
            </div>
            <div className="text-right text-sm leading-relaxed text-muted">
              <div>
                <strong className="font-mono text-ink">{Math.round(fps)}</strong> feet every second
              </div>
              <div>
                <strong className="font-mono text-ink">{(d.total / 360).toFixed(1)}</strong> football fields
              </div>
            </div>
          </div>
        </div>

        <ul className="mt-6 grid gap-2 sm:grid-cols-2">
          {SEGS.filter((s) => s.key !== "lag" || air).map((s) => (
            <li key={s.key} className="flex items-start gap-3 rounded-xl bg-paper p-3">
              <span className="mt-1 h-3 w-3 shrink-0 rounded-sm" style={{ background: s.color }} />
              <span className="flex-1 text-sm leading-snug">
                <span className="flex justify-between gap-2 font-extrabold">
                  {s.label} <span className="font-mono">{Math.round(d[s.key])} ft</span>
                </span>
                <span className="text-muted">{s.note}</span>
              </span>
            </li>
          ))}
        </ul>

        <p className="mt-5 rounded-xl border-2 border-amber/50 bg-amber-soft p-3 text-[0.95rem] leading-snug">
          At <strong>{Math.round(mph / 2)} mph</strong> the braking part is only <strong className="font-mono">{Math.round(half.braking)} ft</strong>. Double the speed and braking
          distance goes up <strong>four times</strong>, to <strong className="font-mono">{Math.round(d.braking)} ft</strong>.
          {wet && " A wet road can double your braking distance."}
        </p>
      </section>

      <section className="rounded-3xl border border-line bg-card p-5 sm:p-7">
        <h2 className="text-xl font-extrabold">Following distance</h2>
        <p className="mt-1 text-muted">One second for every 10 feet of vehicle length under 40 mph, plus one more second above 40.</p>
        <div className="mt-5 grid gap-6 md:grid-cols-2">
          <Slider label="Vehicle length" value={length} min={20} max={80} step={5} unit="ft" onChange={setLength} />
          <div className="rounded-2xl bg-sign p-4 text-white">
            <div className="text-sm font-bold text-white/80">At {mph} mph, leave at least</div>
            <div className="font-mono text-4xl font-bold">{seconds} seconds</div>
            <div className="mt-1 text-sm text-white/80">That&apos;s about {Math.round(seconds * fps)} feet of road between you and the vehicle ahead.</div>
          </div>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-muted">
          How to count it: when the vehicle ahead passes a sign or shadow, count &ldquo;one thousand and one, one thousand and two&hellip;&rdquo; until your front bumper reaches the
          same spot. If you get there before you finish counting, back off.
        </p>
      </section>
      <p className="text-xs text-muted">Numbers are scaled from the CDL manual&apos;s 55 mph example (good brakes, dry pavement, an alert driver). Real distances vary with load, tires and brakes.</p>
    </div>
  );
}

function Toggle({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on} className="flex items-center gap-2 rounded-xl border-2 border-line px-4 py-2.5 text-sm font-extrabold aria-pressed:border-sign aria-pressed:bg-sign-soft">
      <span className={`relative h-5 w-9 rounded-full transition ${on ? "bg-sign" : "bg-line"}`}>
        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-[left] ${on ? "left-[1.1rem]" : "left-0.5"}`} />
      </span>
      {label}
    </button>
  );
}
