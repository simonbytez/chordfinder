"use client";

import Link from "next/link";
import { useState } from "react";
import { PartyPopper } from "lucide-react";
import type { Question } from "@cdl/content/types";
import { useHydrated, useProgress, type Progress } from "@cdl/lib/progress";
import { QuizRunner } from "./QuizRunner";
import { Page, btn } from "./ui";

/** Retry every question whose latest answer was wrong. */
export function Review({ questions }: { questions: Question[] }) {
  const p = useProgress();
  const hydrated = useHydrated();
  if (!hydrated) return <Page narrow><div className="h-64" /></Page>;
  // Remounts once saved progress loads; after that the list stays put while he works through it.
  return <ReviewSession key="loaded" questions={questions} qstats={p.qstats} />;
}

function ReviewSession({ questions, qstats }: { questions: Question[]; qstats: Progress["qstats"] }) {
  const [missed] = useState(() => questions.filter((q) => qstats[q.id]?.last === 0));

  if (!missed.length) {
    return (
      <Page narrow>
        <div className="rounded-3xl border border-line bg-card px-6 py-12 text-center">
          <PartyPopper className="mx-auto h-12 w-12 text-amber" />
          <h1 className="mt-4 text-3xl font-extrabold">Nothing to fix</h1>
          <p className="mx-auto mt-2 max-w-md text-muted">
            {Object.keys(qstats).length
              ? "On every question you've answered, your latest try was right. Take a practice test to find new weak spots."
              : "Questions you miss in lessons, quizzes and tests land here so you can retry them."}
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/cdl/tests" className={btn.primary}>Practice tests</Link>
            <Link href="/cdl/learn" className={btn.ghost}>Lessons</Link>
          </div>
        </div>
      </Page>
    );
  }

  return (
    <QuizRunner
      title="Weak spots"
      kicker="Review"
      banks={[missed]}
      count={Math.min(missed.length, 20)}
      defaultMode="study"
      kind={{ type: "review" }}
      back={{ href: "/cdl", label: "Home" }}
      intro={
        <>
          You have <strong className="text-ink">{missed.length}</strong> question{missed.length === 1 ? "" : "s"} whose latest answer was wrong
          {missed.length > 20 ? ". Here are 20 at a time" : ""}. Get one right and it drops off the list.
        </>
      }
    />
  );
}
