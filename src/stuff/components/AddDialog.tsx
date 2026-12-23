"use client";

import { Camera, ChevronDown, Images, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { readText, scanMany, scanOne } from "@stuff/lib/ai/tasks";
import { CONDITIONS } from "@stuff/lib/categories";
import { forAi, openImage, pad } from "@stuff/lib/images";
import { blankItem, draftValuation, placeName } from "@stuff/lib/items";
import { money, readMoney } from "@stuff/lib/money";
import { blankDraft, readList } from "@stuff/lib/parse";
import { keepPhoto } from "@stuff/lib/photos";
import { addItems, getStuff, placeNamed } from "@stuff/lib/store";
import type { Condition, Draft, Item, Valuation } from "@stuff/lib/types";
import { toast, type Adding } from "@stuff/lib/ui-state";
import { aiContext, useAi } from "@stuff/lib/use-ai";
import { Money, openItem, useCurrency } from "./ItemCard";
import { ItemForm } from "./ItemForm";
import { PlaceInput, Suggestions } from "./PlaceInput";
import { Dialog, Field, IconButton, Problem, Segments, Spinner } from "./ui";

type Shot = { key: string; name: string; image: ImageBitmap; url: string };
/** A thing waiting to be saved, and the photos it came from. */
type Find = Draft & { shots: Shot[]; keep: boolean; pricedBy: Valuation["by"]; ai?: string };

const message = (err: unknown) => (err instanceof Error ? err.message : "Something went wrong. Try again.");

export function AddDialog({ start, onClose }: { start: Adding; onClose: () => void }) {
  const [tab, setTab] = useState(start.tab);
  const [shots, setShots] = useState<Shot[]>([]);
  const [opening, setOpening] = useState(start.files?.length ?? 0);
  const [mode, setMode] = useState<"many" | "one">("many");
  const [note, setNote] = useState("");
  const [text, setText] = useState(start.text ?? "");
  const [busy, setBusy] = useState<{ done: number; of: number } | null>(null);
  const [problem, setProblem] = useState("");
  const [finds, setFinds] = useState<Find[] | null>(null);
  const [saving, setSaving] = useState(false);
  const ai = useAi();
  const stopper = useRef<AbortController | null>(null);
  const made = useRef<Shot[]>([]);
  const first = useRef(start.files);

  const addFiles = async (files: File[]) => {
    setProblem("");
    setOpening((n) => Math.max(n, files.length));
    for (const file of files) {
      try {
        const image = await openImage(file);
        const shot = { key: crypto.getRandomValues(new Uint32Array(1))[0].toString(36), name: file.name, image, url: URL.createObjectURL(file) };
        made.current.push(shot);
        setShots((s) => [...s, shot]);
      } catch (err) {
        setProblem(message(err));
      }
      setOpening((n) => Math.max(0, n - 1));
    }
    setOpening(0);
  };

  useEffect(() => {
    const files = first.current;
    first.current = undefined;
    const timer = files?.length ? setTimeout(() => void addFiles(files), 0) : undefined;
    if (files?.length) return () => { clearTimeout(timer); first.current = files; };
  }, []);
  useEffect(() => () => {
    stopper.current?.abort();
    for (const s of made.current) URL.revokeObjectURL(s.url);
  }, []);

  const tryClose = () => {
    const kept = finds?.filter((f) => f.keep).length ?? 0;
    if (kept && !window.confirm(`Close without saving ${kept === 1 ? "this" : `these ${kept} things`}?`)) return;
    onClose();
  };

  /** Runs something on the AI, with a way to stop it and one place for what goes wrong. */
  const withAi = async (why: string, of: number, work: (ctx: NonNullable<ReturnType<typeof aiContext>>) => Promise<Find[]>) => {
    const stop = new AbortController();
    const ctx = aiContext(why, stop.signal);
    if (!ctx) return;
    stopper.current = stop;
    setProblem("");
    setBusy({ done: 0, of });
    try {
      const found = await work(ctx);
      if (stop.signal.aborted) return;
      if (found.length) setFinds(found);
      else setProblem(tab === "photos" ? "The AI didn’t find anything to list in there. Try a closer or brighter photo." : "The AI didn’t find anything in that. Try one thing per line.");
    } catch (err) {
      if (!stop.signal.aborted) setProblem(message(err));
    } finally {
      if (stopper.current === stop) setBusy(null);
    }
  };

  const scan = () => withAi("Looking at photos", mode === "one" ? 1 : shots.length, async (ctx) => {
    const by = { pricedBy: "ai" as const, ai: ai.label, keep: true };
    if (mode === "one") {
      const found = await scanOne(ctx, await Promise.all(shots.map((s) => forAi(s.image))), note.trim());
      return found.map((d) => ({ ...d, ...by, shots }));
    }
    const results: Find[][] = [];
    const failed: unknown[] = [];
    const queue = shots.map((shot, n) => ({ shot, n }));
    const worker = async () => {
      for (let job = queue.shift(); job; job = queue.shift()) {
        const { shot, n } = job;
        try {
          results[n] = (await scanMany(ctx, await forAi(shot.image), note.trim())).map((d) => ({ ...d, ...by, shots: [shot] }));
        } catch (err) {
          if (ctx.signal?.aborted) throw err;
          failed.push(err);
        }
        setBusy((b) => b && { ...b, done: b.done + 1 });
      }
    };
    await Promise.all([worker(), worker(), worker()]);
    const found = results.flat();
    if (failed.length && !found.length) throw failed[0];
    if (failed.length) toast(`${failed.length} of ${shots.length} photos didn’t work. ${message(failed[0])}`, { bad: true });
    return found;
  });

  const read = () => withAi("Reading a list and pricing it", 1, async (ctx) => {
    const { places, placeList } = getStuff();
    const found = await readText(ctx, text, placeList.map((p) => placeName(places, p.id)));
    return found.map((d) => ({ ...d, shots: [], keep: true, pricedBy: "ai" as const, ai: ai.label }));
  });

  const readPlainly = () => {
    const found = readList(text);
    if (found.length) setFinds(found.map((d) => ({ ...d, shots: [], keep: true, pricedBy: "you" as const })));
    else setProblem("There’s nothing in there to add yet.");
  };

  const byHand = () => setFinds([{ ...blankDraft(), shots, keep: true, pricedBy: "you" }]);

  const saveFinds = async (list: Find[], together: string) => {
    setSaving(true);
    try {
      const now = Date.now();
      const items: Item[] = [];
      for (const [n, f] of list.entries()) {
        const photos: string[] = [];
        for (const s of f.shots) photos.push(await keepPhoto(s.image, f.box));
        const v = draftValuation(f, now, f.pricedBy, f.ai);
        const where = f.place.trim() || together.trim();
        items.push({
          // Spaced a millisecond apart, so they stay in this order
          ...blankItem(now - n), name: f.name.trim(), category: f.category.trim(), brand: f.brand.trim(), model: f.model.trim(), serial: f.serial.trim(),
          about: f.about.trim(), condition: f.condition, qty: f.qty, tags: f.tags, placeId: where ? placeNamed(where) : "", photos, paid: f.paid,
          boughtOn: f.boughtOn, boughtFrom: f.boughtFrom, values: v ? [v] : [],
        });
      }
      await addItems(items);
      toast(items.length === 1 ? `Added ${items[0].name}` : `Added ${items.length} things`, items.length === 1 ? { action: { label: "Open", run: () => openItem(items[0].id) } } : {});
      onClose();
    } catch (err) {
      setSaving(false);
      toast(message(err), { bad: true });
    }
  };

  if (finds) return <Review finds={finds} setFinds={setFinds} saving={saving} onSave={saveFinds} onBack={() => setFinds(null)} onClose={tryClose} />;

  if (tab === "hand") return <ByHand tabs={<Tabs tab={tab} setTab={setTab} />} onClose={onClose} />;

  return (
    <Dialog title="Add stuff" onClose={tryClose} footer={busy
      ? <><span className="mr-auto flex items-center gap-2 text-muted" role="status"><Spinner />{busy.of > 1 ? `Looking at photo ${Math.min(busy.done + 1, busy.of)} of ${busy.of}` : tab === "photos" ? "Looking at your photo" : "Reading your list"}</span>
        <button type="button" className="btn" onClick={() => { stopper.current?.abort(); setBusy(null); }}>Stop</button></>
      : tab === "photos"
        ? <><button type="button" className="btn" disabled={!shots.length} onClick={byHand}>Skip the AI</button>
          <button type="button" className="btn btn-main" disabled={!shots.length || opening > 0} onClick={() => void scan()}>{ai.ready ? `Scan with ${ai.provider.name}` : "Scan with AI"}</button></>
        : <><button type="button" className="btn" disabled={!text.trim()} onClick={readPlainly}>Add as written</button>
          <button type="button" className="btn btn-main" disabled={!text.trim()} onClick={() => void read()}>{ai.ready ? `Price it with ${ai.provider.name}` : "Price it with AI"}</button></>}>
      <div className="space-y-5 p-5">
        <Tabs tab={tab} setTab={setTab} disabled={!!busy} />
        {problem && <Problem>{problem}</Problem>}
        {tab === "photos"
          ? <PhotosTab {...{ shots, setShots, opening, addFiles, mode, setMode, note, setNote }} busy={!!busy} />
          : <>
            <Field label="What have you got?" hint="Any wording works with AI. Without it, put one thing on each line, like the example.">
              <textarea className="field min-h-52 leading-relaxed" autoFocus disabled={!!busy} value={text} onChange={(e) => setText(e.target.value)}
                placeholder={"3x Lodge skillet $20 @Kitchen #cast-iron\nDeWalt drill @Garage › Shelf 2\nBlue velvet couch, bought 2021 for $900"} />
            </Field>
          </>}
      </div>
    </Dialog>
  );
}

function Tabs({ tab, setTab, disabled }: { tab: Adding["tab"]; setTab: (t: Adding["tab"]) => void; disabled?: boolean }) {
  return (
    <div className={disabled ? "pointer-events-none opacity-50" : ""}>
      <Segments label="How to add it" value={tab} onChange={setTab} className="flex w-full" options={[["photos", "Photos"], ["text", "Type a list"], ["hand", "By hand"]]} />
    </div>
  );
}

function PhotosTab({ shots, setShots, opening, addFiles, mode, setMode, note, setNote, busy }: {
  shots: Shot[]; setShots: React.Dispatch<React.SetStateAction<Shot[]>>; opening: number; addFiles: (f: File[]) => Promise<void>;
  mode: "many" | "one"; setMode: (m: "many" | "one") => void; note: string; setNote: (s: string) => void; busy: boolean;
}) {
  const camera = useRef<HTMLInputElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const took = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = [...(e.target.files ?? [])];
    e.target.value = "";
    if (files.length) void addFiles(files);
  };
  const drop = (e: React.DragEvent) => {
    e.preventDefault();
    void addFiles([...e.dataTransfer.files].filter((f) => f.type.startsWith("image/") || /\.hei[cf]$/i.test(f.name)));
  };
  return (
    <div onDragOver={(e) => e.preventDefault()} onDrop={drop} className="space-y-5">
      {shots.length === 0 && !opening
        ? (
          <div className="rounded-2xl border-2 border-dashed border-line px-5 py-10 text-center">
            <p className="text-lg font-semibold">Take a photo of one thing, or a whole shelf</p>
            <p className="mt-1 text-muted">Labels and receipts help. You can also drop or paste photos here.</p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <button type="button" className="btn btn-main pointer-fine:hidden" onClick={() => camera.current?.click()}><Camera className="size-5" />Take a photo</button>
              <button type="button" className="btn" onClick={() => picker.current?.click()}><Images className="size-5" />Choose photos</button>
            </div>
          </div>
        )
        : <>
          <ul className={`grid gap-2 ${shots.length > 1 ? "grid-cols-3 sm:grid-cols-4" : ""}`}>
            {shots.map((s) => (
              <li key={s.key} className={`relative overflow-hidden rounded-xl bg-plume ${busy ? "scanning" : ""} ${shots.length > 1 ? "aspect-square" : ""}`}>
                {/* eslint-disable-next-line @next/next/no-img-element -- a file from this device */}
                <img src={s.url} alt={s.name} className={shots.length > 1 ? "size-full object-cover" : "mx-auto max-h-[38dvh] object-contain"} />
                {!busy && <button type="button" aria-label={`Remove ${s.name}`} onClick={() => setShots((all) => all.filter((x) => x !== s))} className="absolute top-1.5 right-1.5 grid size-8 place-items-center rounded-full bg-black/55 text-white"><X className="size-4" /></button>}
              </li>
            ))}
            {opening > 0 && <li className="grid aspect-square place-items-center rounded-xl bg-sunk text-muted"><Spinner className="size-5" /></li>}
          </ul>
          {!busy && <>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn btn-small pointer-fine:hidden" onClick={() => camera.current?.click()}><Camera className="size-4" />Another</button>
              <button type="button" className="btn btn-small" onClick={() => picker.current?.click()}><Images className="size-4" />More photos</button>
            </div>
            <div>
              <Segments label="What to look for" value={mode} onChange={setMode} className="flex w-full" options={[["many", "Find everything in here"], ["one", shots.length > 1 ? "These are all one thing" : "Just one thing"]]} />
              <p className="mt-1.5 text-sm text-muted">{mode === "many" ? "Each thing gets its own entry, with its picture cut out of the photo." : "Good for the front, the back and the label of a single thing."}</p>
            </div>
            <Field label="Anything the AI should know?"><input className="field" value={note} onChange={(e) => setNote(e.target.value)} placeholder="From my grandmother, about 1950. Still works." /></Field>
          </>}
        </>}
      <input ref={camera} type="file" accept="image/*" capture="environment" hidden onChange={took} />
      <input ref={picker} type="file" accept="image/*" multiple hidden onChange={took} />
    </div>
  );
}

function ByHand({ tabs, onClose }: { tabs: React.ReactNode; onClose: () => void }) {
  const [item] = useState(() => blankItem(Date.now()));
  const save = async (changes: Partial<Item>) => {
    await addItems([{ ...item, ...changes }]);
    toast(`Added ${changes.name}`, { action: { label: "Open", run: () => openItem(item.id) } });
    onClose();
  };
  return (
    <Dialog title="Add stuff" onClose={onClose} footer={<button type="submit" form="add-item" className="btn btn-main">Save</button>}>
      <div className="space-y-5 p-5">{tabs}<ItemForm id="add-item" item={item} onSave={(c) => void save(c)} /></div>
    </Dialog>
  );
}

// ---------- Checking what was found ----------

function Review({ finds, setFinds, saving, onSave, onBack, onClose }: {
  finds: Find[]; setFinds: React.Dispatch<React.SetStateAction<Find[] | null>>; saving: boolean;
  onSave: (f: Find[], place: string) => Promise<void>; onBack: () => void; onClose: () => void;
}) {
  const [place, setPlace] = useState("");
  const kept = finds.filter((f) => f.keep);
  const total = kept.reduce((n, f) => n + f.mid * f.qty, 0);
  const unnamed = kept.some((f) => !f.name.trim());
  const change = (key: string, c: Partial<Find>) => setFinds((all) => all && all.map((f) => (f.key === key ? { ...f, ...c } : f)));
  const one = finds.length === 1;

  return (
    <Dialog title={one ? "Check it over" : `Found ${finds.length} things`} onClose={onClose} footer={<>
      <button type="button" className="btn btn-quiet mr-auto" onClick={onBack} disabled={saving}>Back</button>
      {total > 0 && !one && <span className="text-muted">Worth about <strong className="text-ink"><Money n={total} /></strong></span>}
      <button type="button" className="btn btn-main" disabled={!kept.length || unnamed || saving} onClick={() => void onSave(kept, place)}>
        {saving && <Spinner />}{saving ? "Saving" : one ? "Save it" : `Save ${kept.length} ${kept.length === 1 ? "thing" : "things"}`}
      </button>
    </>}>
      <div className="p-5">
        <Suggestions />
        <Field label={one ? "Where is it?" : "Where are they?"} hint={one ? undefined : "Goes on each one that doesn’t have its own place."} className="mb-5">
          <PlaceInput value={place} onChange={setPlace} />
        </Field>
        <ul className="space-y-3">
          {finds.map((f) => <Found key={f.key} find={f} alone={one} onChange={(c) => change(f.key, c)} />)}
        </ul>
      </div>
    </Dialog>
  );
}

function Crop({ find }: { find: Find }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const shot = find.shots[0];
  const { box } = find;
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx || !shot) return;
    const [l, t, r, b] = box ? pad(box) : [0, 0, 1, 1];
    const { width, height } = shot.image;
    const [w, h] = [(r - l) * width, (b - t) * height];
    // Fit all of it into the square
    const scale = Math.min(192 / w, 192 / h);
    ctx.clearRect(0, 0, 192, 192);
    ctx.drawImage(shot.image, l * width, t * height, w, h, (192 - w * scale) / 2, (192 - h * scale) / 2, w * scale, h * scale);
  }, [shot, box]);
  return shot ? <canvas ref={canvas} width={192} height={192} className="size-24 shrink-0 rounded-lg bg-plume" /> : null;
}

function Found({ find: f, alone, onChange }: { find: Find; alone: boolean; onChange: (c: Partial<Find>) => void }) {
  const currency = useCurrency();
  const [open, setOpen] = useState(alone && f.pricedBy === "you");
  const [price, setPrice] = useState(f.mid ? money(f.mid, currency) : "");
  const [paid, setPaid] = useState(f.paid === null ? "" : String(f.paid));
  const typePrice = (text: string) => {
    setPrice(text);
    const n = readMoney(text) ?? 0;
    onChange({ mid: n, low: n, high: n, pricedBy: "you" });
  };
  const name = f.name || "this";
  return (
    <li className={`rounded-2xl border border-line p-3 ${f.keep ? "" : "opacity-50"}`}>
      <div className="flex gap-3">
        <Crop find={f} />
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex gap-2">
            <input className="field min-h-10 font-semibold" aria-label="Name" value={f.name} placeholder="What is it?" autoFocus={alone && !f.name} onChange={(e) => onChange({ name: e.target.value })} />
            {!alone && <label className="grid size-10 shrink-0 cursor-pointer place-items-center"><input type="checkbox" className="size-5 accent-wing" checked={f.keep} onChange={(e) => onChange({ keep: e.target.checked })} aria-label={`Keep ${name}`} /></label>}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input className="field min-h-10 w-28 font-semibold" inputMode="decimal" aria-label={`Worth, in ${currency}`} placeholder="Worth" value={price} onChange={(e) => typePrice(e.target.value)} />
            <span className="text-muted" aria-hidden>×</span>
            <input className="field min-h-10 w-18" type="number" min={1} max={9999} aria-label="Quantity" value={f.qty} onChange={(e) => onChange({ qty: Math.max(1, Math.min(9999, Math.round(Number(e.target.value)) || 1)) })} />
            <input className="field min-h-10 w-40 flex-1" list="magpie-categories" aria-label="Category" placeholder="Category" value={f.category} onChange={(e) => onChange({ category: e.target.value })} />
          </div>
        </div>
      </div>
      {f.pricedBy === "ai" && f.mid > 0 && (
        <p className="mt-2.5 text-sm">
          {f.low !== f.high && <><Money n={f.low} /> to <Money n={f.high} /> used{f.replace ? <>, <Money n={f.replace} /> new</> : ""}. </>}{f.why}
          {f.tip && <span className="text-muted"> To price it better: {f.tip}</span>}
        </p>
      )}
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="mt-2 inline-flex items-center gap-1 rounded text-sm font-semibold text-wing">
        {open ? "Fewer details" : "More details"}<ChevronDown className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="mt-3 grid grid-cols-2 gap-3">
          <Field label="Brand"><input className="field" value={f.brand} onChange={(e) => onChange({ brand: e.target.value })} /></Field>
          <Field label="Model"><input className="field" value={f.model} onChange={(e) => onChange({ model: e.target.value })} /></Field>
          <Field label="Serial number"><input className="field" value={f.serial} onChange={(e) => onChange({ serial: e.target.value })} /></Field>
          <Field label="Condition">
            <select className="field" value={f.condition} onChange={(e) => onChange({ condition: e.target.value as Condition })}>
              <option value="">Not sure</option>
              {CONDITIONS.map(([c, label]) => <option key={c} value={c}>{label}</option>)}
            </select>
          </Field>
          <Field label={`Paid (${currency})`}><input className="field" inputMode="decimal" value={paid} onChange={(e) => { setPaid(e.target.value); onChange({ paid: readMoney(e.target.value) }); }} /></Field>
          {!alone && <Field label="Its own place"><PlaceInput value={f.place} onChange={(v) => onChange({ place: v })} /></Field>}
          <Field label="Description" className="col-span-2"><textarea className="field" rows={2} value={f.about} onChange={(e) => onChange({ about: e.target.value })} /></Field>
          {f.tags.length > 0 && (
            <p className="col-span-2 flex flex-wrap gap-1.5">
              {f.tags.map((t) => <span key={t} className="inline-flex items-center rounded-full bg-wing-soft pl-3 text-sm">{t}<IconButton label={`Remove the tag ${t}`} className="size-7!" onClick={() => onChange({ tags: f.tags.filter((x) => x !== t) })}><X className="size-3.5" /></IconButton></span>)}
            </p>
          )}
        </div>
      )}
    </li>
  );
}
