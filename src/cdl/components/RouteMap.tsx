"use client";

import Link from "next/link";
import { Check, ClipboardCheck } from "lucide-react";
import type { ModuleSummary } from "@cdl/content/summary";
import { useHydrated, useProgress } from "@cdl/lib/progress";
import { ExitSign } from "./ui";

type Track = { id: string; title: string; blurb: string; modules: string[] };

/** The learning path: each module is an exit along a road. */
export function RouteMap({ tracks, modules }: { tracks: Track[]; modules: ModuleSummary[] }) {
  const p = useProgress();
  const hydrated = useHydrated();
  const bySlug = new Map(modules.map((m) => [m.slug, m]));

  return (
    <div className="space-y-12">
      {tracks.map((t) => (
        <section key={t.id}>
          <h2 className="text-2xl font-extrabold tracking-tight">{t.title}</h2>
          <p className="mt-1 max-w-2xl text-muted">{t.blurb}</p>
          <ol className="relative mt-6">
            {/* the road */}
            <span className="absolute top-2 bottom-2 left-[1.45rem] w-3 rounded-full bg-road sm:left-[1.95rem]" aria-hidden>
              <span className="absolute inset-y-2 left-1/2 w-[3px] -translate-x-1/2 bg-[linear-gradient(var(--amber)_0_60%,transparent_60%_100%)] bg-[length:3px_22px]" />
            </span>
            {t.modules.map((slug) => {
              const m = bySlug.get(slug);
              if (!m) return null;
              const done = m.lessons.filter((l) => p.lessons[`${m.slug}/${l.slug}`]).length;
              const complete = hydrated && done === m.lessons.length;
              const quiz = p.quizzes[m.slug];
              return (
                <li key={slug} className="relative mb-4 flex gap-4 pl-0 last:mb-0 sm:gap-6">
                  <div className="relative z-10 pt-3 sm:pl-1">
                    <ExitSign n={m.exit} done={complete} />
                  </div>
                  <Link
                    href={`/cdl/learn/${m.slug}`}
                    className="group flex-1 rounded-2xl border border-line bg-card p-4 transition hover:-translate-y-0.5 hover:border-sign/40 hover:shadow-sm sm:p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h3 className="text-lg font-extrabold leading-tight group-hover:text-sign sm:text-xl">{m.title}</h3>
                      {complete && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-good-soft px-2 py-0.5 text-xs font-extrabold text-good">
                          <Check className="h-3.5 w-3.5" /> Done
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-[0.95rem] leading-snug text-muted">{m.blurb}</p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {m.lessons.map((l) => {
                        const d = hydrated && p.lessons[`${m.slug}/${l.slug}`];
                        return (
                          <span
                            key={l.slug}
                            title={l.title}
                            className={`h-2 flex-1 basis-6 rounded-full ${d ? "bg-good" : "bg-line"}`}
                          />
                        );
                      })}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs font-bold text-muted">
                      <span>
                        {hydrated ? done : 0}/{m.lessons.length} lessons · {m.lessons.reduce((n, l) => n + l.minutes, 0)} min
                      </span>
                      {m.questions > 0 && (
                        <span className="inline-flex items-center gap-1">
                          <ClipboardCheck className="h-3.5 w-3.5" />
                          {hydrated && quiz ? `Quiz best ${quiz.best}%` : `${m.questions} practice questions`}
                        </span>
                      )}
                    </div>
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}
