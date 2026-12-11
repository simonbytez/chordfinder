import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, FileText, Gauge, Layers, Route, Ruler, Target } from "lucide-react";
import { Page, PageHeader } from "@cdl/components/ui";

export const metadata: Metadata = { title: "Toolbox" };

const TOOLS = [
  { href: "/cdl/pre-trip", title: "Pre-trip inspection trainer", text: "Tap your way around a tractor-trailer: every part, what to check, and exactly what to say to the examiner. Then quiz yourself.", Icon: Route, color: "#e8710a" },
  { href: "/cdl/tools/air-brakes", title: "Air brake check simulator", text: "A working dash with a live air gauge, knobs and a stopwatch. Run all the checks, then find the hidden fault in Inspector mode.", Icon: Gauge, color: "var(--bad)" },
  { href: "/cdl/tools/stopping", title: "Stopping distance", text: "Slide the speed and watch perception, reaction, brake lag and braking distance add up. Plus a following-distance calculator.", Icon: Ruler, color: "#0e7490" },
  { href: "/cdl/cards/key-numbers", title: "Key numbers flashcards", text: "Every number the tests ask about, from 4/32 inch to 20–45 psi, as a flashcard deck.", Icon: Layers, color: "#8b5cf6" },
  { href: "/cdl/review", title: "Weak spots", text: "Every question you've gotten wrong, in one place, until you get them right.", Icon: Target, color: "#be185d" },
  { href: "/cdl/docs", title: "Documents", text: "What to bring to the DMV, official FMCSA links, and printable cheat sheets for the cab.", Icon: FileText, color: "var(--muted)" },
];

export default function ToolsPage() {
  return (
    <Page>
      <PageHeader kicker="Toolbox" title="Hands-on practice">
        Reading gets you the permit. These get you through the skills test.
      </PageHeader>
      <div className="grid gap-4 md:grid-cols-2">
        {TOOLS.map(({ href, title, text, Icon, color }) => (
          <Link key={href} href={href} className="group flex gap-4 rounded-2xl border border-line bg-card p-5 transition hover:-translate-y-0.5 hover:border-sign/40 hover:shadow-sm">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl text-white" style={{ background: color }}>
              <Icon className="h-6 w-6" />
            </span>
            <span className="flex-1">
              <span className="flex items-center justify-between gap-2 text-lg font-extrabold leading-tight group-hover:text-sign">
                {title}
                <ArrowRight className="h-5 w-5 shrink-0 text-muted transition group-hover:translate-x-1 group-hover:text-sign" />
              </span>
              <span className="mt-1 block text-[0.95rem] leading-snug text-muted">{text}</span>
            </span>
          </Link>
        ))}
      </div>
    </Page>
  );
}
