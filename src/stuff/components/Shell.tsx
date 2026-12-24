"use client";

import { ChartNoAxesColumn, Cloud, CloudAlert, CloudOff, LayoutGrid, MapPin, MessageCircle, Plus, Settings, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAddress } from "@stuff/lib/address";
import { ago } from "@stuff/lib/dates";
import { stopPricing, usePricing } from "@stuff/lib/pricing";
import { load, useStuff } from "@stuff/lib/store";
import { disconnect, settleAccounts, startSync, syncNow, useSync } from "@stuff/lib/sync";
import { closeAdd, closeAiSetup, dismiss, openAdd, toast, useUi } from "@stuff/lib/ui-state";
import { AddDialog } from "./AddDialog";
import { AiSetup } from "./AiSetup";
import { Bird } from "./Bird";
import { ItemSheet } from "./ItemSheet";
import { Dialog, Spinner } from "./ui";

const NAV = [
  { href: "/stuff", label: "Stuff", Icon: LayoutGrid },
  { href: "/stuff/places", label: "Places", Icon: MapPin },
  { href: "/stuff/stats", label: "Stats", Icon: ChartNoAxesColumn },
  { href: "/stuff/ask", label: "Ask", Icon: MessageCircle },
];

const FROM_GOOGLE: Record<string, { text: string; bad?: boolean }> = {
  connected: { text: "Google Drive is connected" },
  cancelled: { text: "Google Drive wasn’t connected", bad: true },
  expired: { text: "That took too long. Try connecting again.", bad: true },
  unticked: { text: "Magpie needs the Drive box ticked on Google’s page to save there. Try again and tick it.", bad: true },
  failed: { text: "Google didn’t finish connecting. Try again.", bad: true },
};

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const params = useAddress();
  const { ready, problem } = useStuff();
  const { adding, aiSetup } = useUi();
  const itemId = params.get("item");
  const google = params.get("google");

  useEffect(() => {
    void load().then(startSync);
  }, []);

  useEffect(() => {
    if (!google) return;
    const { text, bad } = FROM_GOOGLE[google] ?? {};
    if (text) toast(text, { bad });
    const url = new URL(window.location.href);
    url.searchParams.delete("google");
    window.history.replaceState(null, "", url);
  }, [google]);

  // Photos dropped or pasted anywhere start an add
  useEffect(() => {
    const images = (list?: DataTransfer | null) => [...(list?.files ?? [])].filter((f) => f.type.startsWith("image/") || /\.hei[cf]$/i.test(f.name));
    const over = (e: DragEvent) => { if (e.dataTransfer?.types.includes("Files")) e.preventDefault(); };
    const drop = (e: DragEvent) => {
      if (!e.dataTransfer?.types.includes("Files")) return;
      e.preventDefault();
      const files = images(e.dataTransfer);
      if (files.length && !document.querySelector("dialog[open]")) openAdd({ tab: "photos", files });
    };
    const paste = (e: ClipboardEvent) => {
      const files = images(e.clipboardData);
      if (files.length && !document.querySelector("dialog[open]")) openAdd({ tab: "photos", files });
    };
    window.addEventListener("dragover", over);
    window.addEventListener("drop", drop);
    window.addEventListener("paste", paste);
    return () => {
      window.removeEventListener("dragover", over);
      window.removeEventListener("drop", drop);
      window.removeEventListener("paste", paste);
    };
  }, []);

  return (
    <div className="md:grid md:min-h-dvh md:grid-cols-[13.5rem_minmax(0,1fr)] print:block">
      <aside className="no-print sticky top-0 hidden h-dvh flex-col bg-plume p-4 text-white md:flex">
        <Link href="/stuff" className="flex items-center gap-2.5 rounded-lg">
          <span className="grid size-11 place-items-center rounded-xl bg-[#dfe9e6]"><Bird className="size-9" /></span>
          <span className="font-display text-2xl font-bold tracking-tight">Magpie</span>
        </Link>
        <button type="button" onClick={() => openAdd()} className="btn btn-main mt-6 w-full">
          <Plus className="size-5" /> Add stuff
        </button>
        <nav className="mt-5 grid gap-1" aria-label="Main">
          {[...NAV, { href: "/stuff/settings", label: "Settings", Icon: Settings }].map(({ href, label, Icon }) => (
            <Link key={href} href={href} aria-current={path === href ? "page" : undefined}
              className="relative flex items-center gap-3 rounded-lg px-3 py-2.5 font-semibold text-white/70 hover:bg-white/8 hover:text-white aria-[current=page]:bg-white/12 aria-[current=page]:text-white">
              {path === href && <span className="sheen absolute inset-y-2 left-0 w-1 rounded-full" />}
              <Icon className="size-5" aria-hidden /> {label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto grid gap-3">
          <SyncStatus />
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- home is a separate app with its own layout */}
          <a href="/" className="px-3 text-sm text-white/50 hover:text-white">boomcat</a>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="no-print flex items-center justify-between px-4 pt-3 md:hidden">
          <Link href="/stuff" className="flex items-center gap-2 rounded-lg">
            <Bird className="size-9 rounded-lg dark:bg-[#dfe9e6]" />
            <span className="font-display text-xl font-bold tracking-tight">Magpie</span>
          </Link>
          <div className="flex items-center gap-1">
            <SyncStatus small />
            <Link href="/stuff/settings" aria-label="Settings" className="grid size-10 place-items-center rounded-lg text-muted"><Settings className="size-5" /></Link>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 pt-4 pb-32 md:px-8 md:pt-8 md:pb-16 print:max-w-none print:p-0">
          {problem && <p role="alert" className="mb-4 rounded-xl bg-bad-soft px-4 py-3 text-bad">{problem}</p>}
          {ready ? children : <div className="grid h-60 place-items-center text-muted"><Spinner className="size-6" /></div>}
        </main>
      </div>

      <nav className="no-print pb-safe fixed inset-x-0 bottom-0 z-20 border-t border-line bg-card md:hidden" aria-label="Main">
        <div className="mx-auto grid max-w-md grid-cols-5 items-center">
          {NAV.slice(0, 2).map((n) => <Tab key={n.href} {...n} on={path === n.href} />)}
          <button type="button" onClick={() => openAdd()} aria-label="Add stuff" className="sheen mx-auto grid size-13 -translate-y-3 place-items-center rounded-full text-white shadow-lg ring-4 ring-egg">
            <Plus className="size-7" />
          </button>
          {NAV.slice(2).map((n) => <Tab key={n.href} {...n} on={path === n.href} />)}
        </div>
      </nav>

      {ready && itemId && <ItemSheet key={itemId} id={itemId} />}
      {ready && adding && <AddDialog start={adding} onClose={closeAdd} />}
      {ready && aiSetup && (
        <Dialog title="Pick your AI" onClose={closeAiSetup} small>
          <div className="p-5">
            {aiSetup.why && <p className="mb-4 text-muted">{aiSetup.why} needs an AI. Connect yours once and every boomcat app uses it. You only pay its maker for what you use.</p>}
            <AiSetup onDone={closeAiSetup} />
          </div>
        </Dialog>
      )}
      <WhoseStuff />
      <Bottom />
    </div>
  );
}

function Tab({ href, label, Icon, on }: (typeof NAV)[number] & { on: boolean }) {
  return (
    <Link href={href} aria-current={on ? "page" : undefined} className="flex flex-col items-center gap-0.5 py-2 text-xs font-semibold text-muted aria-[current=page]:text-wing">
      <Icon className="size-5.5" aria-hidden /> {label}
    </Link>
  );
}

function SyncStatus({ small = false }: { small?: boolean }) {
  const s = useSync();
  const [now, setNow] = useState(0);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const timer = setInterval(tick, 20_000);
    return () => { clearTimeout(first); clearInterval(timer); };
  }, [s.lastSync]);
  if (s.phase === "checking" && !s.problem) return null;

  const off = s.phase === "off" || s.phase === "unset";
  const text = off ? "On this device only"
    : s.problem ? s.problem.message
      : s.photosLeft ? `Saving ${s.photosLeft} ${s.photosLeft === 1 ? "photo" : "photos"}`
        : s.busy || !s.lastSync ? "Syncing" : `Saved to Drive ${ago(s.lastSync, Math.max(now, s.lastSync))}`;
  const Icon = off ? CloudOff : s.problem ? CloudAlert : Cloud;
  const icon = s.busy ? <Spinner /> : <Icon className="size-4 shrink-0" aria-hidden />;
  const retry = s.phase === "on" && s.problem?.kind !== "reconnect";

  if (small) {
    return <Link href="/stuff/settings#google" aria-label={text} title={text} className={`grid size-10 place-items-center rounded-lg ${s.problem ? "text-bad" : "text-muted"}`}>{icon}</Link>;
  }
  const look = "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-white/65 hover:bg-white/8 hover:text-white";
  return retry
    ? <button type="button" onClick={() => void syncNow()} title="Sync now" className={look}>{icon}<span>{text}</span></button>
    : <Link href="/stuff/settings#google" className={look}>{icon}<span>{text}</span></Link>;
}

/** Signing in with a second Google account on a device that already holds the first one's stuff. */
function WhoseStuff() {
  const { otherAccount } = useSync();
  if (!otherAccount) return null;
  const { from, to } = otherAccount;
  return (
    <Dialog title="Whose stuff is this?" onClose={() => void disconnect(false)} small footer={<>
      <button type="button" className="btn" onClick={() => void settleAccounts("replace")}>Switch to {to.email}</button>
      <button type="button" className="btn btn-main" onClick={() => void settleAccounts("combine")}>Combine them</button>
    </>}>
      <div className="space-y-3 p-5">
        <p>This device has stuff from <strong>{from.email}</strong>, and you just connected <strong>{to.email}</strong>.</p>
        <p className="text-muted">Combining copies what’s here into {to.email}’s Drive. Switching clears this device first, which leaves {from.email}’s Drive as it was the last time it synced.</p>
      </div>
    </Dialog>
  );
}

function Bottom() {
  const { toasts } = useUi();
  const pricing = usePricing();
  // The Ask page has its box where these would go
  const up = usePathname() === "/stuff/ask";
  const ref = useRef<HTMLDivElement>(null);
  const showing = toasts.length > 0 || pricing.total > 0;
  // Shown again for each message, which puts it above any dialog opened since
  useEffect(() => {
    const el = ref.current;
    if (!el?.showPopover) return;
    if (el.matches(":popover-open")) el.hidePopover();
    if (showing) el.showPopover();
  }, [toasts, showing, pricing.total]);
  return (
    <div ref={ref} popover="manual" className={`no-print pointer-events-none fixed inset-x-0 top-auto m-0 mx-auto w-full max-w-md gap-2 border-0 bg-transparent px-4 open:grid ${up ? "bottom-38 md:bottom-24" : "bottom-24 md:bottom-6"}`}>
      {pricing.total > 0 && (
        <div className="pointer-events-auto flex items-center gap-3 rounded-xl bg-plume px-4 py-3 text-white shadow-xl ring-1 ring-white/15" role="status">
          <Spinner />
          <span className="flex-1">{pricing.total === 1 ? "Looking up the price" : `Looking up prices, ${pricing.done} of ${pricing.total} done`}</span>
          <button type="button" className="font-semibold text-tag" onClick={stopPricing}>Stop</button>
        </div>
      )}
      {toasts.map((t) => (
        <div key={t.id} role={t.bad ? "alert" : "status"} className="pointer-events-auto flex items-center gap-3 rounded-xl bg-plume px-4 py-3 text-white shadow-xl ring-1 ring-white/15">
          <span className="flex-1">{t.text}</span>
          {t.action && <button type="button" className="font-semibold text-tag" onClick={() => { t.action?.run(); dismiss(t.id); }}>{t.action.label}</button>}
          <button type="button" aria-label="Dismiss" className="-mr-1 text-white/60 hover:text-white" onClick={() => dismiss(t.id)}><X className="size-4" /></button>
        </div>
      ))}
    </div>
  );
}
