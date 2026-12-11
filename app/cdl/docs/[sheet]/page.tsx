import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PrintButton } from "@cdl/components/PrintButton";
import { SHEETS } from "@cdl/content/docs";
import { KEY_NUMBERS, type KeyNumber } from "@cdl/content/keyNumbers";
import { PRETRIP } from "@cdl/content/pretrip";
import { Suspense } from "react";
import { PageLoading } from "@cdl/components/ui";

type Params = Promise<{ sheet: string }>;

export function generateStaticParams() {
  return SHEETS.map((s) => ({ sheet: s.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { sheet } = await params;
  const s = SHEETS.find((x) => x.slug === sheet);
  return { title: s?.title ?? "Cheat sheet" };
}

function KeyNumbersSheet() {
  const groups = [...new Set(KEY_NUMBERS.map((k) => k.group))];
  return (
    <div className="columns-1 gap-8 sm:columns-2 print:columns-2 print:text-[10.5pt]">
      {groups.map((g) => (
        <section key={g} className="mb-5 break-inside-avoid">
          <h2 className="mb-1.5 border-b-2 border-ink pb-0.5 text-sm font-extrabold uppercase tracking-widest">{g}</h2>
          <dl>
            {KEY_NUMBERS.filter((k: KeyNumber) => k.group === g).map((k) => (
              <div key={k.label} className="flex gap-3 border-b border-line py-1 leading-snug break-inside-avoid">
                <dt className="w-28 shrink-0 font-mono text-[0.9em] font-bold">{k.value}</dt>
                <dd className="text-[0.92em]">{k.label}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}

function PreTripSheet() {
  return (
    <div className="columns-1 gap-8 sm:columns-2 print:columns-2 print:text-[9pt]">
      {PRETRIP.map((a) => (
        <section key={a.id} className="mb-5 break-inside-avoid-column">
          <h2 className="mb-1.5 border-b-2 border-ink pb-0.5 text-sm font-extrabold uppercase tracking-widest">
            {a.n}. {a.title}
          </h2>
          <ul>
            {a.items.map((it) => (
              <li key={it.part} className="flex gap-2 border-b border-line py-1 leading-snug break-inside-avoid">
                <span className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded-sm border-2 border-ink/60" />
                <span className="text-[0.9em]">
                  <strong>{it.part}:</strong> {it.say}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

const AIR_STEPS = [
  { t: "Governor cut-out", d: "Engine running, build air. Compressor stops at about 125 psi (check the truck's spec)." },
  { t: "Static leak", d: "Engine off, wheels chocked, both knobs in. Time 1 minute. Lose no more than 2 psi (single vehicle) or 3 psi (combination)." },
  { t: "Applied leak", d: "Hold the brake pedal down with 90+ psi. After the first drop, time 1 minute. Lose no more than 3 psi (single) or 4 psi (combination)." },
  { t: "Low air warning", d: "Key on, engine off. Fan the brakes. Light and buzzer come on before pressure drops below 60 psi." },
  { t: "Spring brakes", d: "Keep fanning. Parking brake knob (and trailer air supply knob) pop out between 20 and 45 psi." },
  { t: "Rate of buildup", d: "Engine at operating rpm (fast idle). Pressure builds from 85 to 100 psi within 45 seconds." },
  { t: "Governor cut-in", d: "Engine running, fan the brakes. Compressor kicks back in at about 100 psi." },
  { t: "Parking brake test", d: "Parking brake set. Gently pull against it in a low gear. It must hold." },
  { t: "Service brake test", d: "Brakes released, roll forward at about 5 mph, brake firmly. No pulling, no unusual feel, no delay." },
];

function AirBrakeSheet() {
  return (
    <div className="print:text-[11pt]">
      <ol className="grid gap-2">
        {AIR_STEPS.map((s, i) => (
          <li key={s.t} className="flex gap-3 border-b border-line pb-2 break-inside-avoid">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-ink font-mono text-sm font-bold text-paper print:border print:border-black print:bg-white print:text-black">
              {i + 1}
            </span>
            <span>
              <strong className="block">{s.t}</strong>
              <span className="leading-snug">{s.d}</span>
            </span>
          </li>
        ))}
      </ol>
      <div className="mt-6 grid grid-cols-2 gap-3 text-center sm:grid-cols-5 print:grid-cols-5">
        {[
          ["150", "safety valve"],
          ["~125", "cut-out"],
          ["~100", "cut-in"],
          ["60", "low air warning"],
          ["20–45", "spring brakes"],
        ].map(([v, l]) => (
          <div key={l} className="rounded-xl border-2 border-ink/70 p-2">
            <div className="font-mono text-xl font-bold">{v}</div>
            <div className="text-xs font-bold uppercase tracking-wider">{l}</div>
          </div>
        ))}
      </div>
      <p className="mt-4 text-sm text-muted">Many states run the skills-test version as four steps: static leak, applied leak, low air warning, spring brakes pop out. Check your state&apos;s manual.</p>
    </div>
  );
}

async function SheetPageBody({ params }: { params: Params }) {
  const { sheet } = await params;
  const s = SHEETS.find((x) => x.slug === sheet);
  if (!s) notFound();
  return (
    <div className="mx-auto max-w-4xl px-4 py-6 print:max-w-none print:p-0">
      <div className="no-print mb-5 flex items-center justify-between gap-3">
        <Link href="/cdl/docs" className="inline-flex items-center gap-1 text-sm font-bold text-muted hover:text-sign">
          <ArrowLeft className="h-4 w-4" /> Documents
        </Link>
        <PrintButton />
      </div>
      <div className="rounded-2xl border border-line bg-card p-5 sm:p-8 print:rounded-none print:border-0 print:p-0">
        <header className="mb-5 flex items-end justify-between gap-4 border-b-4 border-sign pb-3 print:border-black">
          <h1 className="text-2xl font-extrabold leading-tight sm:text-3xl print:text-2xl">{s.title}</h1>
          <span className="shrink-0 text-xs font-extrabold uppercase tracking-widest text-muted">Rig Ready · CDL</span>
        </header>
        {s.slug === "key-numbers" && <KeyNumbersSheet />}
        {s.slug === "pre-trip" && <PreTripSheet />}
        {s.slug === "air-brake-check" && <AirBrakeSheet />}
      </div>
    </div>
  );
}

// Reading params suspends; the boundary keeps client navigation instant.
export default function SheetPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<PageLoading />}>
      <SheetPageBody params={params} />
    </Suspense>
  );
}
