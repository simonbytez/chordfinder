import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock } from "lucide-react";
import { Blocks } from "@cdl/components/Blocks";
import { LessonFooter } from "@cdl/components/LessonBits";
import { ExitSign, PageLoading } from "@cdl/components/ui";
import { MODULES, exitNumber, getLesson, getModule, nextLesson } from "@cdl/content";
import { Suspense } from "react";

type Params = Promise<{ module: string; lesson: string }>;

export function generateStaticParams() {
  return MODULES.flatMap((m) => m.lessons.map((l) => ({ module: m.slug, lesson: l.slug })));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { module, lesson } = await params;
  const m = getModule(module);
  const l = m && getLesson(m, lesson);
  return { title: l ? `${l.title} · ${m.short}` : "Lesson" };
}

async function LessonPageBody({ params }: { params: Params }) {
  const { module, lesson } = await params;
  const m = getModule(module);
  const l = m && getLesson(m, lesson);
  if (!m || !l) notFound();

  const i = m.lessons.indexOf(l);
  const isLast = i === m.lessons.length - 1;
  const n = nextLesson(m, l);

  return (
    <article className="mx-auto max-w-[44rem] px-4 py-6 sm:py-10">
      <Link href={`/cdl/learn/${m.slug}`} className="no-print mb-5 inline-flex items-center gap-2 text-sm font-bold text-muted hover:text-sign">
        <ExitSign n={exitNumber(m)} size="sm" />
        {m.title}
      </Link>

      <div className="mb-3 flex items-center gap-1.5" aria-label={`Lesson ${i + 1} of ${m.lessons.length}`}>
        {m.lessons.map((x, j) => (
          <Link
            key={x.slug}
            href={`/cdl/learn/${m.slug}/${x.slug}`}
            title={x.title}
            className={`h-1.5 flex-1 rounded-full transition ${j === i ? "bg-sign" : j < i ? "bg-sign/40" : "bg-line hover:bg-muted/50"}`}
          />
        ))}
      </div>
      <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-sign">
        Lesson {i + 1} of {m.lessons.length}
      </p>
      <h1 className="mt-1 text-[2rem] font-extrabold leading-[1.1] tracking-tight sm:text-[2.6rem]">{l.title}</h1>
      <p className="mt-3 text-lg leading-relaxed text-muted">{l.summary}</p>
      <p className="mt-3 flex items-center gap-1.5 text-sm font-bold text-muted">
        <Clock className="h-4 w-4" /> {l.minutes} min read
      </p>
      <div className="road-dash mt-6 mb-2 h-[3px]" aria-hidden />

      <Blocks blocks={l.blocks} />

      <LessonFooter
        moduleSlug={m.slug}
        lessonSlug={l.slug}
        isLastInModule={isLast}
        quizHref={m.questions.length ? `/cdl/quiz/${m.slug}` : null}
        next={n ? { href: `/cdl/learn/${n.module.slug}/${n.lesson.slug}`, title: n.lesson.title, moduleTitle: n.module === m ? undefined : n.module.short } : null}
      />
    </article>
  );
}

// Reading params suspends; the boundary keeps client navigation instant.
export default function LessonPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<PageLoading />}>
      <LessonPageBody params={params} />
    </Suspense>
  );
}
