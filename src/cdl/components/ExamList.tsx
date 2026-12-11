"use client";

import Link from "next/link";
import { ArrowRight, History } from "lucide-react";
import type { ExamSummary } from "@cdl/content/summary";
import { useHydrated, useProgress } from "@cdl/lib/progress";
import { bestScore, mastery } from "./Dashboard";
import { Ring } from "./ui";

export function ExamList({ exams }: { exams: ExamSummary[] }) {
  const p = useProgress();
  const hydrated = useHydrated();
  const groups = [
    { title: "For your permit (Class A)", ids: ["general", "air-brakes", "combination"] },
    { title: "Endorsements", ids: ["tanker", "doubles", "hazmat"] },
  ];
  const history = hydrated ? [...p.exams].reverse().slice(0, 8) : [];

  return (
    <div className="space-y-10">
      {groups.map((g) => (
        <section key={g.title}>
          <h2 className="mb-3 text-xl font-extrabold">{g.title}</h2>
          <div className="grid gap-3 md:grid-cols-3">
            {exams
              .filter((e) => g.ids.includes(e.id))
              .map((e) => {
                const m = hydrated ? mastery(e.bank, p) : 0;
                const best = hydrated ? bestScore(e.id, p) : null;
                const runs = hydrated ? p.exams.filter((x) => x.id === e.id).length : 0;
                return (
                  <Link key={e.id} href={`/cdl/tests/${e.id}`} className="group flex flex-col rounded-2xl border border-line bg-card p-5 transition hover:-translate-y-0.5 hover:border-sign/40 hover:shadow-sm">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-xs font-extrabold uppercase tracking-widest text-muted">{e.who}</div>
                        <h3 className="mt-1 text-xl font-extrabold leading-tight group-hover:text-sign">{e.title}</h3>
                      </div>
                      <Ring pct={m} size={52} stroke={5} color={m >= 0.8 ? "var(--good)" : "var(--sign)"}>
                        <span className="font-mono text-[0.7rem] font-bold">{Math.round(m * 100)}%</span>
                      </Ring>
                    </div>
                    <p className="mt-2 flex-1 text-sm leading-snug text-muted">{e.blurb}</p>
                    <div className="mt-4 flex items-center justify-between text-sm font-bold">
                      <span>
                        {e.count} Qs · pass {Math.ceil(e.count * 0.8)}
                      </span>
                      <span className={best !== null && best >= 0.8 ? "text-good" : "text-muted"}>
                        {best === null ? "Not taken" : `Best ${Math.round(best * 100)}% · ${runs}×`}
                      </span>
                    </div>
                    <span className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-sign py-2.5 font-extrabold text-white transition group-hover:brightness-110">
                      Start test <ArrowRight className="h-4 w-4" />
                    </span>
                  </Link>
                );
              })}
          </div>
        </section>
      ))}

      {history.length > 0 && (
        <section>
          <h2 className="mb-3 flex items-center gap-2 text-xl font-extrabold">
            <History className="h-5 w-5" /> Recent tests
          </h2>
          <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-card">
            {history.map((h, i) => {
              const e = exams.find((x) => x.id === h.id);
              const pct = h.score / h.total;
              return (
                <li key={i} className="flex items-center justify-between gap-3 px-4 py-3">
                  <span className="font-bold">{e?.title}</span>
                  <span className="text-sm text-muted">{new Date(h.at).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span>
                  <span className={`font-mono font-bold ${pct >= 0.8 ? "text-good" : "text-bad"}`}>
                    {h.score}/{h.total}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
