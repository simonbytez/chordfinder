"use client";

import { ArrowLeft, Copy, ExternalLink, Globe, Heart, ImagePlus, Pencil, Star, Trash2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { writeListing, type Listing } from "@stuff/lib/ai/tasks";
import { conditionLabel, statusLabel } from "@stuff/lib/categories";
import { isoDay, showDay } from "@stuff/lib/dates";
import { forAi, openImage } from "@stuff/lib/images";
import { latest, placePath, worth } from "@stuff/lib/items";
import { range, readMoney } from "@stuff/lib/money";
import { keepPhoto, photoBlob } from "@stuff/lib/photos";
import { checkPrices, usePricing } from "@stuff/lib/pricing";
import { editItem, purgeItems, restoreItems, trashItems, useStuff } from "@stuff/lib/store";
import type { Item, Valuation } from "@stuff/lib/types";
import { toast } from "@stuff/lib/ui-state";
import { aiContext } from "@stuff/lib/use-ai";
import { LineChart } from "./charts";
import { Money, PhotoById, useCurrency } from "./ItemCard";
import { ItemForm } from "./ItemForm";
import { Dialog, Field, IconButton, Spinner } from "./ui";

function close() {
  // Back, if opening it is what added to the history; otherwise the link came from elsewhere
  if ((window.history.state as { magpieItem?: boolean } | null)?.magpieItem) return window.history.back();
  const url = new URL(window.location.href);
  url.searchParams.delete("item");
  window.history.replaceState(null, "", url);
}

export function ItemSheet({ id }: { id: string }) {
  const { items } = useStuff();
  const item = items.get(id);
  const [editing, setEditing] = useState(false);

  if (!item || item.purged) {
    return (
      <Dialog title="Not here" kind="sheet" onClose={close}>
        <p className="p-5 text-muted">This isn’t on this device. If you just added it somewhere else, it’ll show up once both devices have synced.</p>
      </Dialog>
    );
  }
  if (editing) {
    return (
      <Dialog key="edit" title="Edit" kind="sheet" onClose={() => setEditing(false)} footer={<>
        <button type="button" className="btn" onClick={() => setEditing(false)}>Cancel</button>
        <button type="submit" form="edit-item" className="btn btn-main">Save</button>
      </>}>
        <div className="p-5"><ItemForm id="edit-item" item={item} onSave={(changes) => { void editItem(id, changes); setEditing(false); }} /></div>
      </Dialog>
    );
  }
  return <Dialog key="view" title={item.name || "Unnamed"} hideTitle kind="sheet" onClose={close}><View item={item} onEdit={() => setEditing(true)} /></Dialog>;
}

function View({ item, onEdit }: { item: Item; onEdit: () => void }) {
  const { places } = useStuff();
  const path = placePath(places, item.placeId);
  const trash = () => {
    void trashItems([item.id]);
    toast("Moved to the trash", { action: { label: "Undo", run: () => void restoreItems([item.id]) } });
    close();
  };
  const details: [string, React.ReactNode][] = [
    ["Category", item.category], ["Place", path.length ? path.map((p) => p.name).join(" › ") : ""], ["Quantity", item.qty > 1 ? item.qty : ""],
    ["Condition", conditionLabel(item.condition)], ["Brand", item.brand], ["Model", item.model],
    ["Serial number", item.serial && <CopyText text={item.serial} />],
    ["Paid", item.paid !== null && <><Money n={item.paid} />{item.qty > 1 && " each"}</>], ["Bought", [showDay(item.boughtOn), item.boughtFrom].filter(Boolean).join(", ")],
    ["Warranty", item.warrantyUntil && `Until ${showDay(item.warrantyUntil)}`], ["Tags", item.tags.join(", ")], ["Added", showDay(item.createdAt)],
  ];
  return (
    <article className="pb-10">
      <Photos item={item} />
      <div className="px-5 pt-4">
        {item.deletedAt && (
          <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl bg-bad-soft px-4 py-3">
            <span className="flex-1">In the trash since {showDay(item.deletedAt)}</span>
            <button type="button" className="btn btn-small" onClick={() => void restoreItems([item.id])}>Bring it back</button>
            <button type="button" className="btn btn-small btn-bad" onClick={() => { void purgeItems([item.id]); close(); }}>Delete for good</button>
          </div>
        )}
        <div className="flex items-start gap-1">
          <h2 className="flex-1 pt-1 font-display text-2xl leading-tight font-bold text-balance">{item.name || "Unnamed"}</h2>
          <IconButton label={item.fav ? "Remove from favorites" : "Add to favorites"} aria-pressed={item.fav} onClick={() => void editItem(item.id, { fav: !item.fav })}>
            <Heart className={`size-5 ${item.fav ? "fill-bad stroke-bad" : ""}`} />
          </IconButton>
          <button type="button" className="btn btn-small" onClick={onEdit}><Pencil className="size-4" />Edit</button>
        </div>
        {item.about && <p className="mt-2 text-muted">{item.about}</p>}

        <Price item={item} />

        <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5 border-t border-line pt-5">
          {details.filter(([, v]) => v !== "" && v !== false && v !== undefined).map(([k, v]) => <div key={k} className="contents"><dt className="text-muted">{k}</dt><dd className="min-w-0 break-words">{v}</dd></div>)}
        </dl>
        {item.notes && <p className="mt-5 rounded-xl bg-sunk p-4 whitespace-pre-wrap">{item.notes}</p>}

        {!item.deletedAt && <>
          <Whereabouts item={item} />
          <button type="button" className="btn btn-quiet btn-bad mt-6 -ml-4" onClick={trash}><Trash2 className="size-4" />Move to trash</button>
        </>}
      </div>
    </article>
  );
}

function CopyText({ text }: { text: string }) {
  return (
    <button type="button" title="Copy" className="inline-flex items-center gap-1.5 rounded font-mono text-[0.95em] hover:text-wing" onClick={() => { void navigator.clipboard.writeText(text).then(() => toast("Copied")); }}>
      {text}<Copy className="size-3.5 text-muted" aria-hidden />
    </button>
  );
}

function Photos({ item }: { item: Item }) {
  const [at, setAt] = useState(0);
  const [busy, setBusy] = useState(false);
  const picker = useRef<HTMLInputElement>(null);
  const shown = Math.min(at, Math.max(0, item.photos.length - 1));
  const id = item.photos[shown];

  const add = async (files: File[]) => {
    setBusy(true);
    try {
      const ids: string[] = [];
      for (const file of files) {
        const image = await openImage(file);
        ids.push(await keepPhoto(image));
        image.close();
      }
      await editItem(item.id, { photos: [...item.photos, ...ids] });
      setAt(item.photos.length);
    } catch (err) {
      toast(err instanceof Error ? err.message : "That photo couldn’t be added.", { bad: true });
    } finally {
      setBusy(false);
    }
  };
  const remove = () => {
    const before = item.photos;
    void editItem(item.id, { photos: before.filter((p) => p !== id) });
    toast("Photo removed", { action: { label: "Undo", run: () => void editItem(item.id, { photos: before }) } });
  };
  const round = "grid size-10 place-items-center rounded-full bg-black/55 text-white backdrop-blur hover:bg-black/75";

  return (
    <div className="relative">
      <div className={`${id ? "h-[min(46dvh,24rem)] bg-plume" : "h-44"} relative`}>
        <PhotoById id={id} alt={item.name} category={item.category} size="full" fit="object-contain" />
      </div>
      <div className="absolute inset-x-3 top-3 flex justify-between">
        <button type="button" aria-label="Close" onClick={close} className={round}><ArrowLeft className="size-5 md:hidden" /><X className="hidden size-5 md:block" /></button>
        <div className="flex gap-2">
          {id && <button type="button" aria-label="Remove this photo" title="Remove this photo" onClick={remove} className={round}><Trash2 className="size-4.5" /></button>}
          {shown > 0 && <button type="button" aria-label="Make this the cover" title="Make this the cover" className={round} onClick={() => { void editItem(item.id, { photos: [id, ...item.photos.filter((p) => p !== id)] }); setAt(0); }}><Star className="size-4.5" /></button>}
          <button type="button" aria-label="Add photos" title="Add photos" disabled={busy} onClick={() => picker.current?.click()} className={round}>{busy ? <Spinner /> : <ImagePlus className="size-4.5" />}</button>
        </div>
      </div>
      <input ref={picker} type="file" accept="image/*" multiple hidden onChange={(e) => { const files = [...(e.target.files ?? [])]; e.target.value = ""; if (files.length) void add(files); }} />
      {item.photos.length > 1 && (
        <div className="flex gap-2 overflow-x-auto bg-plume px-3 pb-3">
          {item.photos.map((p, i) => (
            <button key={p} type="button" aria-label={`Photo ${i + 1}`} aria-pressed={i === shown} onClick={() => setAt(i)} className="size-14 shrink-0 overflow-hidden rounded-lg opacity-60 aria-pressed:opacity-100 aria-pressed:ring-2 aria-pressed:ring-white">
              <PhotoById id={p} alt="" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const SURE = { low: "a rough guess", medium: "fairly sure", high: "sure" };

function whoSays(v: Valuation): string {
  const day = showDay(v.at);
  if (v.by === "you") return `You set this on ${day}`;
  const how = v.by === "web" ? "looked this up online" : "judged this without checking online";
  return `${v.ai || "AI"} ${how} on ${day}${v.confidence ? `, and is ${SURE[v.confidence]}` : ""}`.replace("is a rough", "calls it a rough");
}

function Price({ item }: { item: Item }) {
  const currency = useCurrency();
  const pricing = usePricing();
  const [setting, setSetting] = useState(false);
  const v = latest(item);
  const total = worth(item);
  const looking = pricing.ids.has(item.id);
  const change = v && item.paid !== null ? (v.mid - item.paid) * item.qty : null;

  return (
    <section className="mt-5" aria-label="Price">
      {v && total !== null ? <>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="price-tag text-3xl"><Money n={total} /></span>
          <span className="text-muted">
            {item.qty > 1 && <><Money n={v.mid} /> each<br /></>}
            {v.low !== v.high && <>Could sell for {range(v.low, v.high, currency)}</>}
            {v.replace ? <>{v.low !== v.high && <br />}<Money n={v.replace} /> to buy new</> : null}
          </span>
        </div>
        {change !== null && Math.round(change) !== 0 && <p className="mt-3">You paid <Money n={(item.paid ?? 0) * item.qty} />, so it’s {change > 0 ? "up" : "down"} <Money n={Math.abs(change)} />.</p>}
        {v.why && <p className="mt-3">{v.why}</p>}
        <p className="mt-1 text-sm text-muted">{whoSays(v)}.</p>
        {!!v.comps?.length && (
          <ul className="mt-4 divide-y divide-line rounded-xl border border-line">
            {v.comps.map((c, i) => (
              <li key={i} className="flex items-baseline gap-3 px-4 py-2.5">
                <span className="min-w-0 flex-1">
                  {c.url ? <a href={c.url} target="_blank" rel="noreferrer" className="underline decoration-line underline-offset-2 hover:decoration-wing">{c.title}</a> : c.title}
                  <span className="block text-sm text-muted">{{ sold: "Sold", asking: "Asking price", new: "New" }[c.kind]}{c.where && `, ${c.where}`}</span>
                </span>
                <span className="font-semibold tabular-nums"><Money n={c.price} /></span>
              </li>
            ))}
          </ul>
        )}
        {!!v.sources?.length && (
          <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-sm text-muted">
            Also read: {v.sources.map((s) => <a key={s.url} href={s.url} target="_blank" rel="noreferrer" className="inline-flex max-w-52 items-center gap-1 underline underline-offset-2 hover:text-wing"><span className="truncate">{s.title}</span><ExternalLink className="size-3 shrink-0" aria-hidden /></a>)}
          </p>
        )}
      </> : <p className="text-muted">No price yet.</p>}

      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className="btn btn-main" disabled={looking} onClick={() => void checkPrices([item.id])}>
          {looking ? <Spinner /> : <Globe className="size-4.5" />}{looking ? "Checking online" : "Check prices online"}
        </button>
        <button type="button" className="btn" onClick={() => setSetting(!setting)} aria-expanded={setting}>Set it yourself</button>
      </div>
      {setting && <SetPrice item={item} onDone={() => setSetting(false)} />}
      {item.values.length > 1 && (
        <div className="mt-5">
          <h3 className="mb-1 text-sm font-semibold text-muted">Price {item.qty > 1 ? "for each " : ""}over time</h3>
          <LineChart small points={item.values.map((x) => ({ at: x.at, total: x.mid }))} currency={currency} label={`Price of ${item.name} over time`} />
        </div>
      )}
    </section>
  );
}

function SetPrice({ item, onDone }: { item: Item; onDone: () => void }) {
  const [text, setText] = useState("");
  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const mid = readMoney(text);
    if (mid === null) return;
    const replace = latest(item)?.replace ?? null;
    void editItem(item.id, { values: [...item.values, { at: Date.now(), low: mid, mid, high: mid, replace, by: "you" }] });
    onDone();
  };
  return (
    <form onSubmit={save} className="mt-3 flex gap-2">
      <input className="field max-w-44" autoFocus inputMode="decimal" aria-label="Worth" placeholder={item.qty > 1 ? "Worth, each" : "Worth"} value={text} onChange={(e) => setText(e.target.value)} />
      <button type="submit" className="btn" disabled={readMoney(text) === null}>Save price</button>
    </form>
  );
}

/** Lending it, selling it, or letting it go. */
function Whereabouts({ item }: { item: Item }) {
  const [open, setOpen] = useState<"lend" | "sold" | null>(null);
  const [listing, setListing] = useState(false);
  const [who, setWho] = useState("");
  const [due, setDue] = useState("");
  const [price, setPrice] = useState("");
  const [today] = useState(() => isoDay(Date.now()));
  const back = () => void editItem(item.id, { status: "have", lentTo: "", lentOn: "", dueBack: "", soldFor: null, soldOn: "" });

  const lend = (e: React.FormEvent) => {
    e.preventDefault();
    void editItem(item.id, { status: "lent", lentTo: who.trim(), lentOn: today, dueBack: due });
    setOpen(null);
  };
  const sell = (e: React.FormEvent) => {
    e.preventDefault();
    void editItem(item.id, { status: "sold", soldFor: readMoney(price), soldOn: today });
    setOpen(null);
  };

  return (
    <section className="mt-6 border-t border-line pt-5" aria-label="Whereabouts">
      {item.status === "lent" && (
        <p className="mb-3">
          Lent to <strong>{item.lentTo || "someone"}</strong>{item.lentOn && ` on ${showDay(item.lentOn)}`}.
          {item.dueBack && <span className={item.dueBack < today ? "text-bad" : ""}> {item.dueBack < today ? "It was due back" : "Due back"} {showDay(item.dueBack)}.</span>}
        </p>
      )}
      {item.status === "sold" && <p className="mb-3">Sold{item.soldFor !== null && <> for <strong><Money n={item.soldFor} /></strong></>}{item.soldOn && ` on ${showDay(item.soldOn)}`}.</p>}
      {(item.status === "gone" || item.status === "selling") && <p className="mb-3">{item.status === "gone" ? "You don’t have this anymore, so it’s left out of your totals." : `Marked ${statusLabel("selling").toLowerCase()}.`}</p>}
      <div className="flex flex-wrap gap-2">
        {item.status === "have" && <button type="button" className="btn btn-small" onClick={() => setOpen(open === "lend" ? null : "lend")} aria-expanded={open === "lend"}>Lend it</button>}
        {item.status === "lent" && <button type="button" className="btn btn-small" onClick={back}>It’s back</button>}
        {(item.status === "have" || item.status === "selling") && <>
          <button type="button" className="btn btn-small" onClick={() => setListing(true)}>Write a listing</button>
          <button type="button" className="btn btn-small" onClick={() => { setPrice(""); setOpen(open === "sold" ? null : "sold"); }} aria-expanded={open === "sold"}>Sold it</button>
        </>}
        {item.status === "have" && <button type="button" className="btn btn-small btn-quiet" onClick={() => void editItem(item.id, { status: "gone" })}>Don’t have it anymore</button>}
        {["selling", "sold", "gone"].includes(item.status) && <button type="button" className="btn btn-small btn-quiet" onClick={back}>{item.status === "selling" ? "Not for sale" : "Still have it"}</button>}
      </div>
      {open === "lend" && (
        <form onSubmit={lend} className="mt-4 grid grid-cols-2 gap-3">
          <Field label="Who has it?"><input className="field" autoFocus required value={who} onChange={(e) => setWho(e.target.value)} /></Field>
          <Field label="Due back"><input className="field" type="date" min={today} value={due} onChange={(e) => setDue(e.target.value)} /></Field>
          <button type="submit" className="btn col-span-2">Lend it</button>
        </form>
      )}
      {open === "sold" && (
        <form onSubmit={sell} className="mt-4 flex items-end gap-2">
          <Field label={item.qty > 1 ? "Sold for, all together" : "Sold for"}><input className="field" autoFocus inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} /></Field>
          <button type="submit" className="btn">Mark it sold</button>
        </form>
      )}
      {listing && <ListingDialog item={item} onClose={() => setListing(false)} />}
    </section>
  );
}

function ListingDialog({ item, onClose }: { item: Item; onClose: () => void }) {
  const [made, setMade] = useState<Listing | null>(null);
  const [problem, setProblem] = useState("");
  const [tries, setTries] = useState(0);
  const latestItem = useRef(item);

  useEffect(() => {
    const stop = new AbortController();
    const write = async () => {
      const it = latestItem.current;
      const ctx = aiContext("Writing a listing", stop.signal);
      if (!ctx) return onClose();
      try {
        const blob = it.photos[0] ? await photoBlob(it.photos[0], "full") : null;
        setMade(await writeListing(ctx, it, blob ? await forAi(await openImage(blob)) : null));
      } catch (err) {
        if (!stop.signal.aborted) setProblem(err instanceof Error ? err.message : "That didn’t work.");
      }
    };
    // A beat later, so the double run in development doesn't pay for two
    const timer = setTimeout(() => void write(), 50);
    return () => { clearTimeout(timer); stop.abort(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per try
  }, [tries]);

  const copy = (text: string) => void navigator.clipboard.writeText(text).then(() => toast("Copied"));
  return (
    <Dialog title="Listing" onClose={onClose} small footer={made && <>
      <button type="button" className="btn" onClick={() => { setMade(null); setTries(tries + 1); }}>Write another</button>
      {item.status === "have" && <button type="button" className="btn" onClick={() => { void editItem(item.id, { status: "selling" }); onClose(); }}>Mark it for sale</button>}
      <button type="button" className="btn btn-main" onClick={() => copy(`${made.title}\n\n${made.body}`)}><Copy className="size-4" />Copy</button>
    </>}>
      <div className="p-5">
        {problem ? <div className="space-y-3"><p role="alert" className="text-bad">{problem}</p><button type="button" className="btn" onClick={() => { setProblem(""); setTries(tries + 1); }}>Try again</button></div>
          : !made ? <p className="flex items-center gap-3 py-8 text-muted" role="status"><Spinner className="size-5" />Writing it up</p>
            : <>
              <div className="flex items-start justify-between gap-4"><p className="text-lg font-bold">{made.title}</p>{made.price > 0 && <span className="price-tag text-xl"><Money n={made.price} /></span>}</div>
              <p className="mt-3 whitespace-pre-wrap">{made.body}</p>
            </>}
      </div>
    </Dialog>
  );
}
