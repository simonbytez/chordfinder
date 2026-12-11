"use client";

import { Check } from "lucide-react";
import type { DocStage } from "@cdl/content/docs";
import { setCheck, useHydrated, useProgress } from "@cdl/lib/progress";
import { Bar } from "./ui";

export function Paperwork({ stages }: { stages: DocStage[] }) {
  const p = useProgress();
  const hydrated = useHydrated();
  const all = stages.flatMap((s) => s.steps);
  const done = hydrated ? all.filter((s) => p.checks[`doc:${s.id}`]).length : 0;

  return (
    <div>
      <div className="mb-5 flex items-center gap-3">
        <Bar pct={done / all.length} className="flex-1" color={done === all.length ? "var(--good)" : "var(--sign)"} />
        <span className="font-mono text-sm font-bold text-muted">
          {done}/{all.length}
        </span>
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        {stages.map((stage, si) => (
          <section key={stage.title}>
            <h3 className="mb-3 flex items-center gap-2 text-lg font-extrabold">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-road font-mono text-sm text-white">{si + 1}</span>
              {stage.title}
            </h3>
            <ul className="grid gap-2">
              {stage.steps.map((s) => {
                const on = hydrated && !!p.checks[`doc:${s.id}`];
                return (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => setCheck(`doc:${s.id}`, !on)}
                      aria-pressed={on}
                      className="flex w-full items-start gap-3 rounded-xl border-2 border-line bg-card p-3 text-left transition hover:border-sign/40 aria-pressed:border-good/40 aria-pressed:bg-good-soft"
                    >
                      <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded border-2 ${on ? "border-good bg-good text-white" : "border-line"}`}>
                        {on && <Check className="h-3.5 w-3.5" />}
                      </span>
                      <span>
                        <span className={`block font-bold leading-snug ${on ? "line-through decoration-2 opacity-70" : ""}`}>{s.text}</span>
                        {s.note && <span className="mt-0.5 block text-sm leading-snug text-muted">{s.note}</span>}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
