import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ClipboardCheck, Layers, Trophy } from "lucide-react";
import { ModuleLessons } from "@cdl/components/LessonBits";
import { ExitSign, Page, PageLoading } from "@cdl/components/ui";
import { MODULES, exitNumber, getExam, getModule } from "@cdl/content";
import { Suspense } from "react";

export function generateStaticParams() {
  return MODULES.map((m) => ({ module: m.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ module: string }> }): Promise<Metadata> {
  const m = getModule((await params).module);
  return { title: m?.title ?? "Lesson" };
}

async function ModulePageBody({ params }: { params: Promise<{ module: string }> }) {
  const m = getModule((await params).module);
  if (!m) notFound();
  const exam = m.exam ? getExam(m.exam) : undefined;
  const minutes = m.lessons.reduce((n, l) => n + l.minutes, 0);

  return (
    <Page narrow>
      <Link href="/cdl/learn" className="mb-4 inline-flex items-center gap-1 text-sm font-bold text-muted hover:text-sign">
        ← All lessons
      </Link>
      <div className="mb-8 flex items-start gap-4">
        <ExitSign n={exitNumber(m)} size="lg" />
        <div>
          <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">{m.title}</h1>
          <p className="mt-2 text-[1.05rem] leading-relaxed text-muted">{m.blurb}</p>
          <p className="mt-2 text-sm font-bold text-muted">
            {m.lessons.length} lessons · about {minutes} minutes{exam ? ` · on the ${exam.title} test` : ""}
          </p>
        </div>
      </div>

      <ModuleLessons moduleSlug={m.slug} lessons={m.lessons.map(({ slug, title, minutes, summary }) => ({ slug, title, minutes, summary }))} />

      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        {m.questions.length > 0 && (
          <Link href={`/cdl/quiz/${m.slug}`} className="group flex items-center gap-3 rounded-2xl bg-sign p-4 text-white hover:brightness-110">
            <ClipboardCheck className="h-7 w-7 shrink-0 text-amber" />
            <span>
              <span className="block font-extrabold">Module quiz</span>
              <span className="block text-sm text-white/80">10 questions from a bank of {m.questions.length}, with explanations</span>
            </span>
          </Link>
        )}
        {m.cards.length > 0 && (
          <Link href={`/cdl/cards/${m.slug}`} className="group flex items-center gap-3 rounded-2xl border border-line bg-card p-4 hover:border-sign/40">
            <Layers className="h-7 w-7 shrink-0 text-sign" />
            <span>
              <span className="block font-extrabold group-hover:text-sign">Flashcards</span>
              <span className="block text-sm text-muted">{m.cards.length} cards for this section</span>
            </span>
          </Link>
        )}
        {exam && (
          <Link href={`/cdl/tests/${exam.id}`} className="group flex items-center gap-3 rounded-2xl border border-line bg-card p-4 hover:border-sign/40 sm:col-span-2">
            <Trophy className="h-7 w-7 shrink-0 text-amber" />
            <span>
              <span className="block font-extrabold group-hover:text-sign">{exam.title} practice test</span>
              <span className="block text-sm text-muted">
                {exam.count} questions like the real test, from this module and the others it covers
              </span>
            </span>
          </Link>
        )}
      </div>
    </Page>
  );
}

// Reading params suspends; the boundary keeps client navigation instant.
export default function ModulePage({ params }: { params: Promise<{ module: string }> }) {
  return (
    <Suspense fallback={<PageLoading />}>
      <ModulePageBody params={params} />
    </Suspense>
  );
}
