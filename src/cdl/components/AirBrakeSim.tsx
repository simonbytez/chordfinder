"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Footprints, Gauge as GaugeIcon, KeyRound, RotateCcw, Search, Timer, Volume2, VolumeX, X } from "lucide-react";
import { btn } from "./ui";

// ── The truck ───────────────────────────────────────────────────────────────
// One combined air pressure (both needles track it), a compressor with a
// governor, leaks, spring brakes and a low air warning. Time runs 4× fast so a
// one-minute leak test takes 15 seconds.

const SPEED = 4;
type Key = "off" | "on" | "run";
type Knob = "in" | "out"; // out = brakes set
type Fault = "leak" | "warning" | "spring" | "buildup" | "governor";
type CheckId = "cutout" | "static" | "applied" | "warning" | "spring" | "buildup" | "cutin" | "parking" | "service";

type Sim = {
  t: number;
  p: number;
  key: Key;
  fast: boolean;
  pedal: boolean;
  parking: Knob;
  trailer: Knob;
  loaded: boolean;
  cutoutSeen: boolean;
  fault: Fault | null;
  timer: null | { kind: "static" | "applied"; start: number; startP: number };
  buildStart: number | null;
  results: Partial<Record<CheckId, number>>;
  msg: { text: string; tone: "info" | "good" | "bad" } | null;
};

function params(f: Fault | null, fast: boolean) {
  return {
    cutOut: f === "governor" ? 145 : 125,
    cutIn: f === "governor" ? 118 : 100,
    warnAt: f === "warning" ? 49 : 62,
    popAt: f === "spring" ? 14 : 38,
    rate: f === "buildup" ? (fast ? 0.28 : 0.2) : fast ? 1.0 : 0.55, // psi per sim second
    leakReleased: (f === "leak" ? 5.5 : 1.2) / 60,
    leakApplied: (f === "leak" ? 8 : 2.2) / 60,
    leakParked: 0.4 / 60,
  };
}

function fresh(fault: Fault | null): Sim {
  return {
    t: 0, p: 82, key: "off", fast: false, pedal: false, parking: "out", trailer: "out",
    loaded: true, cutoutSeen: false, fault, timer: null, buildStart: null, results: {}, msg: null,
  };
}

/** Watch for the moments the checks measure: warning on, knobs popping, buildup window. */
function observe(prev: Sim, s: Sim): Sim {
  const P = params(s.fault, s.fast);
  const r = { ...s.results };
  let { parking, trailer, buildStart, msg } = s;
  const powered = s.key !== "off";
  if (powered && prev.p >= P.warnAt && s.p < P.warnAt) {
    r.warning = P.warnAt;
    msg = { text: `Low air warning came on at ${P.warnAt} psi.`, tone: "info" };
  }
  if (prev.p >= P.popAt && s.p < P.popAt && (parking === "in" || trailer === "in")) {
    parking = "out";
    trailer = "out";
    r.spring = P.popAt;
    msg = { text: `Pop! Both knobs popped out at ${P.popAt} psi. The spring brakes are on.`, tone: "info" };
  }
  if (s.key === "run" && prev.p < 85 && s.p >= 85) buildStart = s.t;
  if (s.key !== "run" || s.p < 84) buildStart = null;
  if (buildStart !== null && prev.p < 100 && s.p >= 100) {
    r.buildup = Math.round(s.t - buildStart);
    msg = { text: `85 to 100 psi took ${r.buildup} seconds.`, tone: "info" };
    buildStart = null;
  }
  return { ...s, results: r, parking, trailer, buildStart, msg };
}

function tick(s: Sim, dt: number): Sim {
  const P = params(s.fault, s.fast);
  let { p, loaded, cutoutSeen, timer, msg } = s;
  const r = { ...s.results };
  if (s.key === "run") {
    if (loaded && p >= P.cutOut) {
      loaded = false;
      cutoutSeen = true;
      r.cutout = P.cutOut;
      msg = { text: `The compressor stopped pumping at ${P.cutOut} psi. That's the governor cut-out.`, tone: "info" };
    } else if (!loaded && p <= P.cutIn) {
      loaded = true;
      if (cutoutSeen) {
        r.cutin = P.cutIn;
        msg = { text: `The compressor kicked back in at ${P.cutIn} psi. That's the governor cut-in.`, tone: "info" };
      }
    }
    if (loaded) p += P.rate * dt;
  }
  const leak = s.parking === "out" && s.trailer === "out" ? P.leakParked : s.pedal ? P.leakApplied : P.leakReleased;
  p = Math.max(0, Math.min(150, p - leak * dt));
  const t = s.t + dt;

  if (timer) {
    const bad =
      s.key === "run" ? "you started the engine" :
      s.parking === "out" || s.trailer === "out" ? "the brakes were set (push both knobs in)" :
      timer.kind === "static" && s.pedal ? "you pressed the brake pedal" :
      timer.kind === "applied" && !s.pedal ? "you let off the brake pedal" : null;
    if (bad) {
      msg = { text: `Timer stopped: ${bad}.`, tone: "bad" };
      timer = null;
    } else if (t - timer.start >= 60) {
      const drop = Math.round((timer.startP - p) * 10) / 10;
      r[timer.kind] = drop;
      msg = { text: `One minute: the pressure dropped ${drop} psi.`, tone: "info" };
      timer = null;
    }
  }
  return observe(s, { ...s, t, p, loaded, cutoutSeen, timer, results: r, msg });
}

// ── The checks ──────────────────────────────────────────────────────────────

const CHECKS: { id: CheckId; title: string; how: string; spec: string; pass: (v: number) => boolean; unit: string }[] = [
  { id: "cutout", title: "Governor cut-out", how: "Start the engine and let the air build. Watch for the compressor to stop.", spec: "About 125 psi (check the truck's spec)", pass: (v) => v >= 115 && v <= 135, unit: "psi" },
  { id: "static", title: "Static leak test", how: "Full air, engine off, both knobs pushed in (brakes released), feet off the pedal. Time one minute.", spec: "Lose no more than 3 psi in a minute (2 for a straight truck)", pass: (v) => v <= 3, unit: "psi lost" },
  { id: "applied", title: "Applied leak test", how: "Engine off, knobs in. Hold the brake pedal down, let the first drop settle, then time one minute.", spec: "Lose no more than 4 psi in a minute (3 for a straight truck)", pass: (v) => v <= 4, unit: "psi lost" },
  { id: "warning", title: "Low air warning", how: "Key on, engine off. Fan the brake pedal and watch for the light and buzzer.", spec: "Must come on before the pressure drops below 60 psi", pass: (v) => v >= 60, unit: "psi" },
  { id: "spring", title: "Spring brakes pop out", how: "Keep fanning. Watch the yellow and red knobs.", spec: "Knobs pop out between 20 and 45 psi", pass: (v) => v >= 20 && v <= 45, unit: "psi" },
  { id: "buildup", title: "Rate of air buildup", how: "Start the engine with the pressure under 85 psi, set fast idle, and time 85 to 100 psi.", spec: "85 to 100 psi within 45 seconds", pass: (v) => v <= 45, unit: "sec" },
  { id: "cutin", title: "Governor cut-in", how: "With the engine running after cut-out, fan the brakes until the compressor starts again.", spec: "About 100 psi", pass: (v) => v >= 90 && v <= 110, unit: "psi" },
  { id: "parking", title: "Parking brake test", how: "Engine running, yellow knob out, red knob in. Tug gently against it in a low gear.", spec: "The truck holds", pass: () => true, unit: "" },
  { id: "service", title: "Service brake test", how: "Both knobs in, full air. Roll forward at about 5 mph and brake firmly.", spec: "Stops straight, no pulling or delay", pass: () => true, unit: "" },
];

const FAULT_CHECK: Record<Fault, CheckId> = { leak: "static", warning: "warning", spring: "spring", buildup: "buildup", governor: "cutout" };
const FAULTS = Object.keys(FAULT_CHECK) as Fault[];

// ── Dash pieces ─────────────────────────────────────────────────────────────

function AirGauge({ p }: { p: number }) {
  const cx = 110, cy = 110, r = 92;
  const ang = (v: number) => ((135 + (270 * Math.max(0, Math.min(150, v))) / 150) * Math.PI) / 180;
  // Rounded: Node and the browser can disagree on the last bit of Math.cos, which breaks hydration.
  const r2 = (n: number) => Math.round(n * 100) / 100;
  const pt = (v: number, rr: number) => [r2(cx + rr * Math.cos(ang(v))), r2(cy + rr * Math.sin(ang(v)))];
  const needle = (v: number, color: string) => {
    const [x, y] = pt(v, r - 18);
    return <line x1={cx} y1={cy} x2={x} y2={y} stroke={color} strokeWidth="4" strokeLinecap="round" style={{ transition: "all .12s linear" }} />;
  };
  return (
    <svg viewBox="0 0 220 200" className="h-auto w-full max-w-[260px]" role="img" aria-label={`Air pressure ${Math.round(p)} psi`}>
      <circle cx={cx} cy={cy} r={r + 8} fill="#0d0f10" stroke="#3a3f44" strokeWidth="4" />
      {Array.from({ length: 31 }, (_, i) => {
        const v = i * 5;
        const [x1, y1] = pt(v, r - 2), [x2, y2] = pt(v, r - (v % 30 === 0 ? 16 : v % 10 === 0 ? 11 : 7));
        return <line key={v} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#e8e6df" strokeWidth={v % 30 === 0 ? 2.5 : 1.2} />;
      })}
      {[0, 30, 60, 90, 120, 150].map((v) => {
        const [x, y] = pt(v, r - 30);
        return <text key={v} x={x} y={y + 5} textAnchor="middle" fontSize="15" fontWeight="800" fill="#e8e6df">{v}</text>;
      })}
      <text x={cx} y={cy + 34} textAnchor="middle" fontSize="10" fontWeight="800" fill="#9aa0a6" letterSpacing="2">AIR PSI</text>
      {needle(Math.max(0, p - 2.5), "#ef4444")}
      {needle(p, "#22c55e")}
      <circle cx={cx} cy={cy} r="8" fill="#e8e6df" />
      <text x={cx} y={cy + 62} textAnchor="middle" fontSize="22" fontWeight="800" fill="#f5c22b" fontFamily="var(--font-overpass-mono)">{Math.round(p)}</text>
    </svg>
  );
}

function KnobButton({ shape, state, label, onClick }: { shape: "diamond" | "octagon"; state: Knob; label: string; onClick: () => void }) {
  const out = state === "out";
  return (
    <button type="button" onClick={onClick} className="group flex flex-col items-center gap-1.5 rounded-xl p-2 hover:bg-white/5" aria-pressed={!out} aria-label={`${label}: ${out ? "pulled out, brakes set. Tap to push in." : "pushed in, brakes released. Tap to pull out."}`}>
      <span className={`grid h-16 w-16 place-items-center transition-transform duration-150 ${out ? "scale-110" : "scale-95"}`}>
        {shape === "diamond" ? (
          <span className={`block h-11 w-11 rotate-45 rounded-md border-4 bg-[#f5c22b] ${out ? "border-[#fff6c8] shadow-[0_6px_0_#8a6a00]" : "border-[#c79a08] shadow-[0_1px_0_#8a6a00]"}`} />
        ) : (
          <svg viewBox="0 0 60 60" className={`h-14 w-14 ${out ? "drop-shadow-[0_6px_0_#6b0f0f]" : "drop-shadow-[0_1px_0_#6b0f0f]"}`}>
            <polygon points="18,3 42,3 57,18 57,42 42,57 18,57 3,42 3,18" fill="#dc2626" stroke={out ? "#ffd1d1" : "#991b1b"} strokeWidth="4" />
          </svg>
        )}
      </span>
      <span className="text-center text-[0.65rem] font-extrabold uppercase leading-tight tracking-wider text-white/80">{label}</span>
      <span className={`rounded px-1.5 py-0.5 text-[0.6rem] font-extrabold uppercase tracking-wider ${out ? "bg-[#f5c22b] text-black" : "bg-white/15 text-white/70"}`}>
        {out ? "Out · set" : "In · released"}
      </span>
    </button>
  );
}

function useBuzzer(on: boolean, enabled: boolean) {
  const ctx = useRef<AudioContext | null>(null);
  useEffect(() => {
    if (!on || !enabled) return;
    if (!ctx.current) ctx.current = new AudioContext();
    const ac = ctx.current;
    const beep = () => {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = "square";
      o.frequency.value = 880;
      g.gain.setValueAtTime(0.04, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.35);
      o.connect(g).connect(ac.destination);
      o.start();
      o.stop(ac.currentTime + 0.36);
    };
    beep();
    const id = setInterval(beep, 700);
    return () => clearInterval(id);
  }, [on, enabled]);
}

// ── The simulator ───────────────────────────────────────────────────────────

export function AirBrakeSim() {
  const [sim, setSim] = useState<Sim>(() => fresh(null));
  const [inspector, setInspector] = useState(false);
  const [guess, setGuess] = useState<CheckId | null>(null);
  const [sound, setSound] = useState(false);

  useEffect(() => {
    let last = performance.now();
    let raf = 0;
    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000) * SPEED;
      last = now;
      setSim((s) => tick(s, dt));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const P = params(sim.fault, sim.fast);
  const warn = sim.key !== "off" && sim.p < P.warnAt;
  useBuzzer(warn, sound);

  const act = (f: (s: Sim) => Sim) => setSim((s) => observe(s, f(s)));
  const say = (s: Sim, text: string, tone: "info" | "good" | "bad" = "bad"): Sim => ({ ...s, msg: { text, tone } });

  const setKey = (key: Key) =>
    act((s) => {
      if (key === "run" && s.key === "run") return s;
      if (key === "run" && s.parking === "in") return say(s, "Set the parking brake (yellow knob out) before you start the engine.");
      return { ...s, key, fast: key === "run" ? s.fast : false, loaded: key === "run" ? s.p < params(s.fault, s.fast).cutOut : s.loaded };
    });
  const fan = () => act((s) => (s.pedal ? s : { ...s, p: Math.max(0, s.p - 6) }));
  const togglePedal = () => act((s) => (s.pedal ? { ...s, pedal: false } : { ...s, pedal: true, p: Math.max(0, s.p - 6) }));
  const toggleParking = () =>
    act((s) => (s.parking === "in" ? { ...s, parking: "out" } : s.p < 65 ? say(s, "Not enough air to hold the spring brakes off. Build pressure past about 65 psi first.") : { ...s, parking: "in" }));
  const toggleTrailer = () =>
    act((s) => (s.trailer === "in" ? { ...s, trailer: "out" } : s.p < 65 ? say(s, "Not enough air to charge the trailer. Build pressure past about 65 psi first.") : { ...s, trailer: "in", p: s.p - 8 }));
  const startTimer = (kind: "static" | "applied") =>
    act((s) => {
      if (s.key === "run") return say(s, "Turn the engine off first, so the compressor isn't refilling the tanks.");
      if (s.parking === "out" || s.trailer === "out") return say(s, "Push both knobs in to release the brakes first. Leaks show up when the system is charged.");
      if (s.p < 90) return say(s, "Build the air back up first. Start a leak test with a full system.");
      if (kind === "static" && s.pedal) return say(s, "Let off the brake pedal for the static test.");
      if (kind === "applied" && !s.pedal) return say(s, "Hold the brake pedal down first (tap Hold pedal), then start the timer.");
      return { ...s, timer: { kind, start: s.t, startP: s.p }, msg: { text: "Timing one minute…", tone: "info" } };
    });
  const tug = () =>
    act((s) => {
      if (s.key !== "run") return say(s, "Start the engine for the tug test.");
      if (s.parking === "in") return say(s, "The truck rolled! Pull the yellow knob out to set the parking brake first.");
      if (s.trailer === "out") return say(s, "Push the red knob in so you're testing the tractor's parking brake alone.");
      return { ...s, results: { ...s.results, parking: 1 }, msg: { text: "You eased against the parking brake in low gear. It held.", tone: "good" } };
    });
  const roll = () =>
    act((s) => {
      if (s.key !== "run") return say(s, "Start the engine first.");
      if (s.parking === "out" || s.trailer === "out") return say(s, "Push both knobs in to release the brakes before you roll.");
      if (s.p < 90) return say(s, "Let the air build to normal pressure before the brake test.");
      return { ...s, p: s.p - 6, results: { ...s.results, service: 1 }, msg: { text: "Rolled to about 5 mph and braked firmly: stopped straight, no pull, no delay.", tone: "good" } };
    });

  function restart(asInspector: boolean) {
    setInspector(asInspector);
    setGuess(null);
    setSim(fresh(asInspector ? FAULTS[Math.floor(Math.random() * FAULTS.length)] : null));
  }

  const timerLeft = sim.timer ? Math.max(0, 60 - (sim.t - sim.timer.start)) : 0;
  const nextCheck = CHECKS.find((c) => sim.results[c.id] === undefined);
  const faultCheck = sim.fault ? FAULT_CHECK[sim.fault] : null;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      {/* Dash */}
      <div className="lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-3xl bg-[#1b1e21] p-4 text-white shadow-lg ring-4 ring-[#2a2d31] sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-2">
              <span className={`rounded-md px-2.5 py-1 text-center text-xs font-extrabold tracking-widest ${warn ? "animate-pulse bg-red-600 text-white shadow-[0_0_18px_#dc2626]" : "bg-white/5 text-white/25"}`}>LOW AIR</span>
              <span className={`rounded-md px-2.5 py-1 text-center text-xs font-extrabold tracking-widest ${sim.parking === "out" && sim.key !== "off" ? "bg-red-600/90 text-white" : "bg-white/5 text-white/25"}`}>PARK</span>
              <span className={`rounded-md px-2.5 py-1 text-center text-[0.65rem] font-extrabold tracking-wider ${sim.key === "run" && sim.loaded ? "bg-emerald-600/80 text-white" : "bg-white/5 text-white/25"}`}>
                COMPRESSOR
              </span>
            </div>
            <AirGauge p={sim.p} />
            <div className="flex flex-col items-end gap-2 text-right">
              <span className="font-mono text-xs text-white/50">sim clock</span>
              <span className="font-mono text-lg font-bold">
                {Math.floor(sim.t / 60)}:{String(Math.floor(sim.t % 60)).padStart(2, "0")}
              </span>
              {sim.timer && (
                <span className="rounded-md bg-amber px-2 py-1 font-mono text-sm font-extrabold text-black">
                  <Timer className="mr-1 inline h-3.5 w-3.5" />
                  {Math.ceil(timerLeft)}s
                </span>
              )}
              <button type="button" onClick={() => setSound((x) => !x)} className="mt-1 rounded-md p-1.5 text-white/60 hover:bg-white/10" aria-label={sound ? "Mute buzzer" : "Turn on buzzer sound"}>
                {sound ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <p className="mt-1 text-center text-[0.7rem] text-white/45">Green needle: primary · red needle: secondary · time runs 4× fast</p>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <KnobButton shape="diamond" state={sim.parking} label="Parking brake" onClick={toggleParking} />
            <KnobButton shape="octagon" state={sim.trailer} label="Trailer air supply" onClick={toggleTrailer} />
          </div>

          <div className="mt-4 grid grid-cols-3 gap-1 rounded-xl bg-black/30 p-1" role="group" aria-label="Key">
            {(["off", "on", "run"] as Key[]).map((k) => (
              <button key={k} type="button" aria-pressed={sim.key === k} onClick={() => setKey(k)} className="flex items-center justify-center gap-1 rounded-lg py-2 text-xs font-extrabold uppercase tracking-wider text-white/60 aria-pressed:bg-white aria-pressed:text-black">
                {k === "off" ? <KeyRound className="h-3.5 w-3.5" /> : null}
                {k === "off" ? "Key off" : k === "on" ? "Key on" : "Start"}
              </button>
            ))}
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button type="button" disabled={sim.key !== "run"} onClick={() => act((s) => ({ ...s, fast: !s.fast }))} className="rounded-xl bg-white/10 py-2.5 text-sm font-extrabold disabled:opacity-30 aria-pressed:bg-amber aria-pressed:text-black" aria-pressed={sim.fast}>
              {sim.fast ? "Fast idle" : "Idle"}
            </button>
            <button type="button" onClick={fan} disabled={sim.pedal} className="rounded-xl bg-white/10 py-2.5 text-sm font-extrabold active:bg-white/25 disabled:opacity-30">
              <Footprints className="mr-1 inline h-4 w-4" /> Fan pedal
            </button>
          </div>
          <button type="button" onClick={togglePedal} aria-pressed={sim.pedal} className="mt-2 w-full rounded-xl border-2 border-white/15 py-2.5 text-sm font-extrabold aria-pressed:border-amber aria-pressed:bg-amber/20 aria-pressed:text-amber">
            {sim.pedal ? "Holding the brake pedal (tap to let off)" : "Hold pedal down"}
          </button>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button type="button" onClick={tug} className="rounded-xl bg-white/10 py-2.5 text-sm font-extrabold hover:bg-white/15">Tug test</button>
            <button type="button" onClick={roll} className="rounded-xl bg-white/10 py-2.5 text-sm font-extrabold hover:bg-white/15">5 mph brake test</button>
          </div>

          <p
            className={`mt-4 min-h-[3rem] rounded-xl px-3 py-2 text-sm leading-snug ${sim.msg?.tone === "bad" ? "bg-red-500/15 text-red-200" : sim.msg?.tone === "good" ? "bg-emerald-500/15 text-emerald-200" : "bg-white/5 text-white/80"}`}
            aria-live="polite"
          >
            {sim.msg?.text ?? "Turn the key to Start and watch the air build."}
          </p>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={() => restart(false)} className={btn.ghost}>
            <RotateCcw className="h-4 w-4" /> Reset truck
          </button>
          <button type="button" onClick={() => restart(true)} className={btn.amber}>
            <Search className="h-4 w-4" /> Inspector mode
          </button>
        </div>
      </div>

      {/* Checklist */}
      <div>
        {inspector ? (
          <div className="mb-4 rounded-2xl border-2 border-amber bg-amber-soft p-4">
            <p className="font-extrabold">Inspector mode: one thing on this truck is out of spec.</p>
            <p className="mt-1 text-sm leading-snug">Run the checks. You&apos;ll see the numbers but not whether they pass, just like the real thing. When you spot the problem, pick it below.</p>
          </div>
        ) : (
          <div className="mb-4 rounded-2xl border border-line bg-card p-4 text-sm leading-relaxed text-muted">
            This is a tractor-trailer, so it uses the combination-vehicle leak limits. The steps are in a sensible order for one run, starting with the governor.
          </div>
        )}
        <ol className="grid gap-2.5">
          {CHECKS.map((c, i) => {
            const v = sim.results[c.id];
            const measured = v !== undefined;
            const ok = measured && c.pass(v);
            const showGrade = measured && (!inspector || guess !== null);
            const isNext = nextCheck?.id === c.id;
            return (
              <li key={c.id} className={`rounded-2xl border-2 bg-card p-4 transition ${isNext ? "border-sign" : showGrade ? (ok ? "border-good/40" : "border-bad/50") : "border-line"}`}>
                <div className="flex items-start gap-3">
                  <span
                    className={`grid h-7 w-7 shrink-0 place-items-center rounded-full font-mono text-xs font-bold ${showGrade ? (ok ? "bg-good text-white" : "bg-bad text-white") : measured ? "bg-blue text-white" : "bg-paper ring-2 ring-line"}`}
                  >
                    {showGrade ? ok ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" /> : i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                      <p className="font-extrabold">{c.title}</p>
                      {measured && c.unit && (
                        <p className="font-mono text-sm font-bold">
                          {v} {c.unit}
                        </p>
                      )}
                    </div>
                    <p className="mt-1 text-[0.92rem] leading-snug text-muted">{c.how}</p>
                    <p className="mt-1.5 text-[0.85rem] font-bold">
                      <GaugeIcon className="mr-1 inline h-3.5 w-3.5 text-sign" />
                      {c.spec}
                    </p>
                    {(c.id === "static" || c.id === "applied") && (
                      <button
                        type="button"
                        onClick={() => startTimer(c.id as "static" | "applied")}
                        disabled={!!sim.timer}
                        className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-road px-3 py-1.5 text-sm font-extrabold text-white disabled:opacity-40"
                      >
                        <Timer className="h-4 w-4" /> {sim.timer?.kind === c.id ? `Timing… ${Math.ceil(timerLeft)}s` : "Start 1-minute timer"}
                      </button>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        {inspector && (
          <div className="mt-5 rounded-2xl border border-line bg-card p-4">
            <p className="font-extrabold">Which check failed?</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {CHECKS.filter((c) => c.unit).map((c) => {
                const state = guess === null ? "idle" : c.id === faultCheck ? "right" : c.id === guess ? "wrong" : "dim";
                return (
                  <button
                    key={c.id}
                    type="button"
                    disabled={guess !== null}
                    onClick={() => setGuess(c.id)}
                    data-state={state}
                    className="rounded-xl border-2 border-line px-3 py-2 text-left text-sm font-bold enabled:hover:border-sign/50 data-[state=dim]:opacity-50 data-[state=right]:border-good data-[state=right]:bg-good-soft data-[state=wrong]:border-bad data-[state=wrong]:bg-bad-soft"
                  >
                    {c.title}
                  </button>
                );
              })}
            </div>
            {guess !== null && (
              <div className="animate-rise mt-4">
                <p className={`font-extrabold ${guess === faultCheck ? "text-good" : "text-bad"}`}>
                  {guess === faultCheck ? "Good catch. That truck shouldn't leave the yard." : "Not that one."}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-muted">
                  The problem was the <strong className="text-ink">{CHECKS.find((c) => c.id === faultCheck)?.title.toLowerCase()}</strong>:{" "}
                  {CHECKS.find((c) => c.id === faultCheck)?.spec.toLowerCase()}.
                  {sim.results[faultCheck!] === undefined && " You hadn't run that check yet, so run every check before you sign off on a truck."}
                </p>
                <button type="button" onClick={() => restart(true)} className={`${btn.primary} mt-3`}>
                  Inspect another truck
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
