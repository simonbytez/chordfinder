"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, Check, CircleCheck, Clock } from "lucide-react";
import type { LessonSummary } from "@cdl/content/summary";
import { MILES, completeLesson, useHydrated, useProgress, visitLesson } from "@cdl/lib/progress";
import { btn } from "./ui";

/** The lesson list on a module page, with checkmarks for finished ones. */
export function ModuleLessons({ moduleSlug, lessons }: { moduleSlug: string; lessons: LessonSummary[] }) {
  const p = useProgress();
  const hydrated = useHydrated();
  return (
    <ol className="grid gap-3">
      {lessons.map((l, i) => {
        const done = hydrated && !!p.lessons[`${moduleSlug}/${l.slug}`];
        return (
          <li key={l.slug}>
            <Link
              href={`/cdl/learn/${moduleSlug}/${l.slug}`}
              className="group flex items-center gap-4 rounded-2xl border border-line bg-card p-4 transition hover:border-sign/40 hover:shadow-sm"
            >
              <span
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-full font-mono text-sm font-bold ${done ? "bg-good text-white" : "bg-paper text-ink ring-2 ring-line"}`}
              >
                {done ? <Check className="h-5 w-5" /> : i + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-lg font-extrabold leading-tight group-hover:text-sign">{l.title}</span>
                <span className="mt-0.5 block text-[0.95rem] leading-snug text-muted">{l.summary}</span>
              </span>
              <span className="hidden shrink-0 items-center gap-1 text-sm font-bold text-muted sm:flex">
                <Clock className="h-4 w-4" /> {l.minutes} min
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

/** End-of-lesson bar: mark it done and roll on to the next one. */
export function LessonFooter({
  moduleSlug,
  lessonSlug,
  next,
  quizHref,
  isLastInModule,
}: {
  moduleSlug: string;
  lessonSlug: string;
  next: { href: string; title: string; moduleTitle?: string } | null;
  quizHref: string | null;
  isLastInModule: boolean;
}) {
  const router = useRouter();
  const p = useProgress();
  const hydrated = useHydrated();
  const [celebrate, setCelebrate] = useState(false);
  const done = hydrated && !!p.lessons[`${moduleSlug}/${lessonSlug}`];

  useEffect(() => {
    visitLesson(moduleSlug, lessonSlug);
  }, [moduleSlug, lessonSlug]);

  function finish(href: string | null) {
    const first = !done;
    completeLesson(moduleSlug, lessonSlug);
    if (first) {
      setCelebrate(true);
      setTimeout(() => href && router.push(href), 650);
    } else if (href) router.push(href);
  }

  const primary = isLastInModule && quizHref ? { href: quizHref, label: "Take the module quiz" } : next ? { href: next.href, label: "Next lesson" } : null;

  return (
    <div className="no-print mt-12 rounded-2xl border-2 border-dashed border-line bg-card p-5 text-center sm:p-6">
      {celebrate ? (
        <div className="animate-pop py-2">
          <CircleCheck className="mx-auto h-10 w-10 text-good" />
          <p className="mt-2 text-xl font-extrabold">Lesson done. +{MILES.lesson} miles</p>
        </div>
      ) : (
        <>
          <p className="text-lg font-extrabold">{done ? "You've finished this lesson." : "Got it?"}</p>
          <p className="mt-1 text-sm text-muted">
            {done ? "Read it again any time." : `Mark it done to log it and earn ${MILES.lesson} miles.`}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            {primary ? (
              <button type="button" className={btn.primary} onClick={() => finish(primary.href)}>
                {done ? primary.label : `Done · ${primary.label.toLowerCase()}`} <ArrowRight className="h-5 w-5" />
              </button>
            ) : (
              <button type="button" className={btn.primary} onClick={() => finish("/cdl")} disabled={done}>
                {done ? "All lessons done" : "Done"} <Check className="h-5 w-5" />
              </button>
            )}
            {isLastInModule && quizHref && next && (
              <Link href={next.href} className={btn.ghost} onClick={() => !done && completeLesson(moduleSlug, lessonSlug)}>
                Skip to {next.moduleTitle ?? "next"}
              </Link>
            )}
          </div>
        </>
      )}
    </div>
  );
}
