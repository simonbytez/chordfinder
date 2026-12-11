"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, ClipboardCheck, FileText, House, Layers, Wrench } from "lucide-react";
import { TruckGlyph } from "./TruckGlyph";

const NAV = [
  { href: "/cdl", label: "Home", Icon: House, exact: true },
  { href: "/cdl/learn", label: "Learn", Icon: BookOpen },
  { href: "/cdl/tests", label: "Tests", Icon: ClipboardCheck },
  { href: "/cdl/cards", label: "Cards", Icon: Layers },
  { href: "/cdl/tools", label: "Toolbox", Icon: Wrench },
  { href: "/cdl/docs", label: "Docs", Icon: FileText, desktopOnly: true },
];

function useActive() {
  const path = usePathname() ?? "";
  return (href: string, exact?: boolean) => (exact ? path === href : path === href || path.startsWith(href + "/"));
}

export function Logo() {
  return (
    <Link href="/cdl" className="group flex items-center gap-2.5 rounded-lg outline-offset-4" aria-label="Rig Ready home">
      <span className="grid h-9 w-9 place-items-center rounded-md bg-amber text-road shadow-[inset_0_0_0_2px_rgba(0,0,0,.15)] transition-transform group-hover:-rotate-6">
        <TruckGlyph className="h-6 w-6" />
      </span>
      <span className="leading-none">
        <span className="block text-[1.15rem] font-extrabold uppercase tracking-wide text-white">Rig Ready</span>
        <span className="block text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-white/70">CDL study guide</span>
      </span>
    </Link>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const active = useActive();
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="no-print sticky top-0 z-30 bg-sign text-white shadow-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
          <Logo />
          <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
            {NAV.map(({ href, label, Icon, exact }) => (
              <Link
                key={href}
                href={href}
                aria-current={active(href, exact) ? "page" : undefined}
                className="flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-bold text-white/80 transition hover:bg-white/10 hover:text-white aria-[current=page]:bg-white/15 aria-[current=page]:text-white"
              >
                <Icon className="h-4 w-4" aria-hidden />
                {label}
              </Link>
            ))}
          </nav>
        </div>
        {/* A strip of road under the sign */}
        <div className="road-dash h-1.5 bg-road" aria-hidden />
      </header>

      <main className="flex-1 pb-24 md:pb-10">{children}</main>

      <footer className="no-print hidden border-t border-line py-6 text-center text-xs text-muted md:block">
        Rig Ready follows the AAMVA model CDL manual that every state&apos;s manual is based on. Your state&apos;s manual has the final word.
        <span className="mx-2">·</span>
        <Link href="/" className="underline-offset-2 hover:underline">
          boomcat
        </Link>
      </footer>

      <nav
        className="no-print pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-line bg-card/95 backdrop-blur md:hidden"
        aria-label="Main"
      >
        <div className="mx-auto grid max-w-md grid-cols-5">
          {NAV.filter((n) => !n.desktopOnly).map(({ href, label, Icon, exact }) => (
            <Link
              key={href}
              href={href}
              aria-current={active(href, exact) ? "page" : undefined}
              className="flex flex-col items-center gap-0.5 py-2 text-[0.7rem] font-bold text-muted aria-[current=page]:text-sign"
            >
              <Icon className="h-5 w-5" aria-hidden />
              {label}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
