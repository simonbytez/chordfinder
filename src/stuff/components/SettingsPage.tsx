"use client";

import { Download, FileSpreadsheet, FileText, FolderUp, QrCode } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { ago, isoDay } from "@stuff/lib/dates";
import { backup, restore, save, toCsv } from "@stuff/lib/export";
import { TRASH_DAYS } from "@stuff/lib/merge";
import { COUNTRIES } from "@stuff/lib/money";
import { changeSettings, clearDevice, purgeItems, restoreItems, setting, useStuff } from "@stuff/lib/store";
import { connectUrl, disconnect, syncNow, useSync } from "@stuff/lib/sync";
import { toast } from "@stuff/lib/ui-state";
import { AiSetup } from "./AiSetup";
import { ItemLink, Photo } from "./ItemCard";
import { Card, Dialog, PageTitle, Problem, Spinner } from "./ui";

export function SettingsPage() {
  const { settings } = useStuff();
  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle title="Settings" />
      <div className="space-y-4">
        <Google />
        <Card>
          <h2 className="font-display text-lg font-bold">Your AI</h2>
          <p className="mb-4 text-muted">It names what’s in your photos, prices things and answers questions. You pay its maker directly for what you use, usually a few cents a photo or price check.</p>
          <AiSetup />
        </Card>
        <Card>
          <label className="flex flex-wrap items-center justify-between gap-3">
            <span><span className="block font-display text-lg font-bold">Where you live</span><span className="text-muted">Sets the currency, and where prices are looked up. Prices you already have aren’t converted.</span></span>
            <select className="field max-w-64" value={setting(settings, "country")} onChange={(e) => void changeSettings({ country: e.target.value })}>
              {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.name} ({c.currency})</option>)}
            </select>
          </label>
        </Card>
        <Data />
        <Trash />
      </div>
    </div>
  );
}

function Google() {
  const sync = useSync();
  const { settings, list } = useStuff();
  const [leaving, setLeaving] = useState(false);
  const [now] = useState(() => Date.now());
  const reconnect = sync.problem?.kind === "reconnect";

  return (
    <Card>
      <div id="google" className="scroll-mt-6">
        <h2 className="font-display text-lg font-bold">Google Drive</h2>
        {sync.phase === "checking" && <p className="mt-1 text-muted">{sync.problem ? sync.problem.message : "Checking"}</p>}
        {sync.phase === "unset" && <p className="mt-1 text-muted">Google sign-in isn’t set up on this site yet, so your stuff stays in this browser. A backup, below, will move it to another device.</p>}
        {sync.phase === "off" && <>
          <p className="mt-1 mb-4 text-muted">Connect it to have your stuff, photos, settings and AI keys on every device you sign in on. They’re saved in your own Drive, in a hidden folder that only Magpie can open. Magpie can’t see your other files.</p>
          <a href={connectUrl("/stuff/settings")} className="btn btn-main">Connect Google Drive</a>
        </>}
        {sync.phase === "on" && <>
          <p className="mt-1">
            {sync.account ? <>Connected as <strong>{sync.account.email}</strong>.</> : "Connected."}{" "}
            <span className="text-muted">{sync.photosLeft ? `${sync.photosLeft} ${sync.photosLeft === 1 ? "photo" : "photos"} still to save.` : sync.lastSync ? `Saved ${ago(sync.lastSync, Math.max(now, sync.lastSync))}.` : ""}</span>
          </p>
          {sync.problem && <div className="mt-3"><Problem>{sync.problem.message}</Problem></div>}
          <label className="mt-4 flex cursor-pointer items-start gap-3">
            <input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-wing" checked={setting(settings, "syncKeys")} onChange={(e) => void changeSettings({ syncKeys: e.target.checked })} />
            <span><span className="font-semibold">Save my AI keys there too</span><span className="block text-muted">So you only type them once. Turn this off to keep them on this device, and they’re taken out of Drive.</span></span>
          </label>
          <div className="mt-4 flex flex-wrap gap-2">
            {reconnect ? <a href={connectUrl("/stuff/settings")} className="btn btn-main">Connect again</a>
              : <button type="button" className="btn" disabled={sync.busy} onClick={() => void syncNow()}>{sync.busy && <Spinner />}{sync.busy ? "Syncing" : "Sync now"}</button>}
            <button type="button" className="btn btn-quiet" onClick={() => setLeaving(true)}>Disconnect</button>
          </div>
        </>}
      </div>
      {leaving && (
        <Dialog title="Disconnect Google Drive?" onClose={() => setLeaving(false)} small footer={<>
          <button type="button" className="btn btn-bad" onClick={() => { setLeaving(false); void disconnect(true).then(() => toast("Disconnected, and this device is cleared")); }}>Disconnect and clear this device</button>
          <button type="button" className="btn btn-main" onClick={() => { setLeaving(false); void disconnect(false).then(() => toast("Disconnected")); }}>Just disconnect</button>
        </>}>
          <div className="space-y-3 p-5">
            <p>Drive keeps its copy, and your other devices keep syncing.</p>
            {list.length > 0 && (sync.problem || sync.photosLeft > 0 || sync.busy) && <Problem>Some of what’s on this device isn’t in Drive yet. Clearing it now would lose that.</Problem>}
          </div>
        </Dialog>
      )}
    </Card>
  );
}

function Data() {
  const { list, places } = useStuff();
  const sync = useSync();
  const [busy, setBusy] = useState("");
  const [clearing, setClearing] = useState(false);
  const picker = useRef<HTMLInputElement>(null);

  const makeBackup = async () => {
    setBusy("Making the backup");
    try {
      save(await backup((done, of) => setBusy(`Packing photo ${done + 1} of ${of}`)), `magpie-${isoDay(Date.now())}.json`);
    } catch (err) {
      toast(err instanceof Error ? err.message : "The backup didn’t work.", { bad: true });
    }
    setBusy("");
  };
  const load = async (file: File) => {
    setBusy("Reading the backup");
    try {
      const n = await restore(file);
      toast(n ? `Brought in ${n} ${n === 1 ? "thing" : "things"}` : "Everything in that backup is already here");
    } catch (err) {
      toast(err instanceof Error ? err.message : "That file couldn’t be read.", { bad: true });
    }
    setBusy("");
  };

  return (
    <Card>
      <h2 className="font-display text-lg font-bold">Take it with you</h2>
      <p className="mb-4 text-muted">A backup has everything, photos included, but never your AI keys.</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn" disabled={!!busy || !list.length} onClick={() => void makeBackup()}><Download className="size-4.5" />Back up</button>
        <button type="button" className="btn" disabled={!!busy} onClick={() => picker.current?.click()}><FolderUp className="size-4.5" />Load a backup</button>
        <button type="button" className="btn" disabled={!list.length} onClick={() => save(new Blob([toCsv(list, places)], { type: "text/csv" }), `magpie-${isoDay(Date.now())}.csv`)}><FileSpreadsheet className="size-4.5" />Spreadsheet</button>
        <Link href="/stuff/report" className="btn"><FileText className="size-4.5" />Insurance report</Link>
        <Link href="/stuff/labels" className="btn"><QrCode className="size-4.5" />Labels</Link>
      </div>
      {busy && <p className="mt-3 flex items-center gap-2 text-muted" role="status"><Spinner />{busy}</p>}
      {(sync.phase === "unset" || sync.phase === "off") && <button type="button" className="btn btn-quiet btn-bad btn-small mt-4 -ml-3" onClick={() => setClearing(true)}>Clear this device</button>}
      <input ref={picker} type="file" accept=".json,application/json" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void load(f); }} />
      {clearing && (
        <Dialog title="Clear this device?" onClose={() => setClearing(false)} small footer={<>
          <button type="button" className="btn" onClick={() => setClearing(false)}>Keep it</button>
          <button type="button" className="btn btn-bad" onClick={() => { setClearing(false); void clearDevice().then(() => toast("This device is cleared")); }}>Clear it</button>
        </>}>
          <p className="p-5">This removes your things, photos, settings and AI keys from this browser. They aren’t being saved to Google Drive, so make a backup first if you want them later.</p>
        </Dialog>
      )}
    </Card>
  );
}

function Trash() {
  const { items } = useStuff();
  const [now] = useState(() => Date.now());
  const [emptying, setEmptying] = useState(false);
  const trash = [...items.values()].filter((i) => i.deletedAt && !i.purged).sort((a, b) => (b.deletedAt ?? 0) - (a.deletedAt ?? 0));
  return (
    <Card>
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-lg font-bold">Trash</h2>
        {trash.length > 0 && <button type="button" className="btn btn-small btn-bad" onClick={() => setEmptying(true)}>Empty it</button>}
      </div>
      <p className="text-muted">{trash.length ? `Things stay here for ${TRASH_DAYS} days, then they’re gone.` : "Nothing in here."}</p>
      <ul className="mt-2 divide-y divide-line">
        {trash.map((i) => (
          <li key={i.id} className="flex items-center gap-3 py-2">
            <ItemLink id={i.id} className="flex min-w-0 flex-1 items-center gap-3 rounded-lg">
              <span className="size-11 shrink-0 overflow-hidden rounded-lg border border-line"><Photo item={i} /></span>
              <span className="min-w-0"><span className="block truncate font-semibold">{i.name || "Unnamed"}</span><span className="text-sm text-muted">Deleted {ago(i.deletedAt ?? now, Math.max(now, i.deletedAt ?? 0))}</span></span>
            </ItemLink>
            <button type="button" className="btn btn-small" onClick={() => void restoreItems([i.id])}>Bring back</button>
          </li>
        ))}
      </ul>
      {emptying && (
        <Dialog title="Empty the trash?" onClose={() => setEmptying(false)} small footer={<>
          <button type="button" className="btn" onClick={() => setEmptying(false)}>Keep it</button>
          <button type="button" className="btn btn-bad" onClick={() => { setEmptying(false); void purgeItems(trash.map((i) => i.id)); }}>Delete {trash.length} for good</button>
        </>}><p className="p-5">This can’t be undone, and it happens on all your devices.</p></Dialog>
      )}
    </Card>
  );
}
