import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { QuizRunner } from "@cdl/components/QuizRunner";
import { MODULES, exitNumber, getModule } from "@cdl/content";
import { Suspense } from "react";
import { PageLoading } from "@cdl/components/ui";

type Params = Promise<{ module: string }>;

export function generateStaticParams() {
  return MODULES.filter((m) => m.questions.length).map((m) => ({ module: m.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const m = getModule((await params).module);
  return { title: m ? `${m.short} quiz` : "Quiz" };
}

async function ModuleQuizPageBody({ params }: { params: Params }) {
  const m = getModule((await params).module);
  if (!m || !m.questions.length) notFound();
  return (
    <QuizRunner
      title={`${m.title} quiz`}
      kicker={`Exit ${exitNumber(m)}`}
      banks={[m.questions]}
      count={10}
      defaultMode="study"
      kind={{ type: "quiz", moduleSlug: m.slug }}
      back={{ href: `/cdl/learn/${m.slug}`, label: m.title }}
      intro={<>Ten questions picked at random from this section&apos;s {m.questions.length}. Take it as many times as you like; you get a new mix each time.</>}
    />
  );
}

// Reading params suspends; the boundary keeps client navigation instant.
export default function ModuleQuizPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<PageLoading />}>
      <ModuleQuizPageBody params={params} />
    </Suspense>
  );
}
