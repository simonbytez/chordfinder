import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, FileText, Printer } from "lucide-react";
import { Paperwork } from "@cdl/components/Paperwork";
import { Page, PageHeader } from "@cdl/components/ui";
import { LINKS, PAPERWORK, SHEETS } from "@cdl/content/docs";

export const metadata: Metadata = { title: "Documents" };

export default function DocsPage() {
  return (
    <Page>
      <PageHeader kicker="Documents" title="Paperwork, links & cheat sheets">
        Everything you need to bring and do on the way to your CDL, the official sites behind it, and printable sheets to keep in your pocket or the cab.
      </PageHeader>

      <section>
        <h2 className="mb-1 text-2xl font-extrabold tracking-tight">Your paperwork checklist</h2>
        <p className="mb-5 text-muted">Tap each one as you get it done. Exact documents vary a little by state, so check your DMV&apos;s list too.</p>
        <Paperwork stages={PAPERWORK} />
      </section>

      <section className="mt-12">
        <h2 className="mb-4 text-2xl font-extrabold tracking-tight">Printable cheat sheets</h2>
        <div className="grid gap-3 md:grid-cols-3">
          {SHEETS.map((s) => (
            <Link key={s.slug} href={`/cdl/docs/${s.slug}`} className="group flex gap-3 rounded-2xl border border-line bg-card p-4 transition hover:-translate-y-0.5 hover:border-sign/40 hover:shadow-sm">
              <span className="grid h-14 w-11 shrink-0 place-items-center rounded-md border-2 border-line bg-paper">
                <FileText className="h-5 w-5 text-sign" />
              </span>
              <span>
                <span className="block font-extrabold leading-tight group-hover:text-sign">{s.title}</span>
                <span className="mt-1 block text-sm leading-snug text-muted">{s.text}</span>
                <span className="mt-2 inline-flex items-center gap-1 text-sm font-bold text-sign">
                  <Printer className="h-4 w-4" /> Open & print
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="mb-4 text-2xl font-extrabold tracking-tight">Official sources</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {LINKS.map((l) => (
            <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className="group flex items-start gap-3 rounded-2xl border border-line bg-card p-4 hover:border-sign/40">
              <ExternalLink className="mt-0.5 h-5 w-5 shrink-0 text-sign" />
              <span>
                <span className="block font-extrabold leading-tight group-hover:text-sign">{l.title}</span>
                <span className="mt-1 block text-sm leading-snug text-muted">{l.text}</span>
              </span>
            </a>
          ))}
        </div>
      </section>

      <section className="mt-12 rounded-2xl border-2 border-dashed border-line p-5">
        <h2 className="text-lg font-extrabold">Your state&apos;s CDL manual</h2>
        <p className="mt-1 leading-relaxed text-muted">
          Every state publishes a free CDL manual, almost word for word from the same AAMVA model manual these lessons follow. Download yours from your state&apos;s DMV (search
          your state&apos;s name plus &ldquo;CDL manual&rdquo;). Where a state rule differs, like fees, permit length or skills test scoring, your state&apos;s manual wins.
        </p>
      </section>
    </Page>
  );
}
