import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { QuizRunner } from "@cdl/components/QuizRunner";
import { EXAMS, examModules, getExam } from "@cdl/content";
import { Suspense } from "react";
import { PageLoading } from "@cdl/components/ui";

type Params = Promise<{ exam: string }>;

export function generateStaticParams() {
  return EXAMS.map((e) => ({ exam: e.id }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const e = getExam((await params).exam);
  return { title: e ? `${e.title} practice test` : "Practice test" };
}

async function ExamPageBody({ params }: { params: Params }) {
  const e = getExam((await params).exam);
  if (!e) notFound();
  const mods = examModules(e.id);
  const bank = mods.reduce((n, m) => n + m.questions.length, 0);
  return (
    <QuizRunner
      title={`${e.title} practice test`}
      kicker="Practice test"
      banks={mods.map((m) => m.questions)}
      count={e.count}
      defaultMode="exam"
      kind={{ type: "exam", examId: e.id }}
      back={{ href: "/cdl/tests", label: "All tests" }}
      intro={
        <>
          {e.count} questions drawn from a bank of {bank}, spread across {mods.length === 1 ? "the whole section" : `all ${mods.length} sections it covers`}, the same length as the real
          test. {e.blurb}
        </>
      }
    />
  );
}

// Reading params suspends; the boundary keeps client navigation instant.
export default function ExamPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<PageLoading />}>
      <ExamPageBody params={params} />
    </Suspense>
  );
}
