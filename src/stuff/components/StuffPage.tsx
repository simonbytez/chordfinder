"use client";

import { Camera, CheckSquare, KeyRound, LayoutGrid, List, PenLine, Search, Tags, X } from "lucide-react";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { useAddress } from "@stuff/lib/address";
import { CATEGORIES, STATUSES, statusLabel } from "@stuff/lib/categories";
import { isoDay, showDay } from "@stuff/lib/dates";
import { latest, owned, placeName, worth } from "@stuff/lib/items";
import { checkPrices } from "@stuff/lib/pricing";
import { find, type Filters, type Sort } from "@stuff/lib/search";
import { totals } from "@stuff/lib/stats";
import { editItems, placeNamed, restoreItems, trashItems, useStuff } from "@stuff/lib/store";
import { connectUrl, useSync } from "@stuff/lib/sync";
import type { Item } from "@stuff/lib/types";
import { openAdd, openAiSetup, toast } from "@stuff/lib/ui-state";
import { useAi } from "@stuff/lib/use-ai";
import { Bird } from "./Bird";
import { ItemCard, ItemLink, Money, Photo } from "./ItemCard";
import { PlaceInput, Suggestions, usePlacePaths } from "./PlaceInput";
import { Dialog } from "./ui";

const SORTS: [Sort, string][] = [["new", "Newest"], ["old", "Oldest"], ["name", "Name"], ["high", "Worth most"], ["low", "Worth least"]];
const PAGE = 60;

/** Changes the address without a trip to the server, so filters survive a reload and can be linked to. */
function setParams(changes: Record<string, string>) {
  const url = new URL(window.location.href);
  for (const [k, v] of Object.entries(changes)) {
    if (v) url.searchParams.set(k, v);
    else url.searchParams.delete(k);
  }
  window.history.replaceState(window.history.state, "", url);
}

export function StuffPage() {
  const { list, places } = useStuff();
  const params = useAddress();
  const paths = usePlacePaths();
  const urlQuery = params.get("q") ?? "";
  const [typed, setTyped] = useState({ text: urlQuery, from: urlQuery });
  // What's in the box, unless a link has set a new search since
  const query = typed.from === urlQuery ? typed.text : urlQuery;
  const searching = useDeferredValue(query);
  const [picked, setPicked] = useState<Set<string> | null>(null);
  const [today] = useState(() => isoDay(Date.now()));

  useEffect(() => {
    if (query === urlQuery) return;
    const timer = setTimeout(() => {
      setParams({ q: query });
      setTyped({ text: query, from: query });
    }, 400);
    return () => clearTimeout(timer);
  }, [query, urlQuery]);

  const category = params.get("category") ?? "";
  const placeId = params.get("place") ?? "";
  const status = params.get("status") ?? "";
  const tag = params.get("tag") ?? "";
  const view = params.get("view") === "list" ? "list" : "grid";
  const sort = (params.get("sort") ?? (searching.trim() ? "best" : "new")) as Sort;

  const shown = useMemo(() => {
    const filters: Filters = { category, placeId, status, tag };
    return find(list, places, searching, filters, sort, today);
  }, [list, places, searching, category, placeId, status, tag, sort, today]);
  const mine = useMemo(() => list.filter(owned), [list]);
  const sum = useMemo(() => totals(mine, "sell"), [mine]);
  const shownSum = useMemo(() => totals(shown, "sell"), [shown]);

  if (!list.length) return <Welcome />;

  const categories = [...new Set([...CATEGORIES.filter((c) => mine.some((i) => i.category === c)), ...mine.map((i) => i.category).filter(Boolean)])];
  const tags = [...new Set(list.flatMap((i) => i.tags))].sort();
  const filtered = !!(query.trim() || category || placeId || status || tag);
  const clear = () => {
    setTyped({ text: "", from: "" });
    setParams({ q: "", category: "", place: "", status: "", tag: "" });
  };
  const chip = "h-10 max-w-44 rounded-full border border-line bg-card px-3 text-sm font-semibold data-on:border-wing data-on:bg-wing-soft";

  return <>
    <Suggestions />
    <div className="mb-4 flex flex-wrap items-baseline gap-x-3">
      <h1 className="font-display text-3xl font-bold tracking-tight">
        {placeId && placeId !== "none" && places.get(placeId) ? places.get(placeId)?.name : "Your stuff"}
      </h1>
      <p className="text-muted">
        {filtered
          ? <>{shown.length} of {mine.length} {mine.length === 1 ? "thing" : "things"}{shownSum.total > 0 && <>, worth about <Money n={shownSum.total} /></>}</>
          : <>{sum.things} {sum.things === 1 ? "thing" : "things"}{sum.total > 0 && <>, worth about <Money n={sum.total} /></>}</>}
      </p>
    </div>

    <div className="relative">
      <Search className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-muted" aria-hidden />
      <input type="search" value={query} onChange={(e) => setTyped({ text: e.target.value, from: urlQuery })} aria-label="Search your stuff"
        placeholder="Search by name, brand, place, serial number…" title="Shortcuts: #tag, in:garage, >100, <50, is:lent, no:price"
        className="field h-12 rounded-xl pr-11 pl-11 [&::-webkit-search-cancel-button]:hidden" />
      {query && <button type="button" aria-label="Clear the search" onClick={() => { setTyped({ text: "", from: "" }); setParams({ q: "" }); }} className="absolute top-1/2 right-2 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-muted"><X className="size-5" /></button>}
    </div>

    <div className="-mx-4 mt-3 mb-5 flex items-center gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">
      <select className={chip} data-on={category || undefined} value={category} aria-label="Category" onChange={(e) => setParams({ category: e.target.value })}>
        <option value="">Any category</option>
        {categories.map((c) => <option key={c}>{c}</option>)}
        <option value="none">No category</option>
      </select>
      <select className={chip} data-on={placeId || undefined} value={placeId} aria-label="Place" onChange={(e) => setParams({ place: e.target.value })}>
        <option value="">Any place</option>
        {paths.map((p) => <option key={p.id} value={p.id}>{p.path}</option>)}
        <option value="none">No place</option>
      </select>
      <select className={chip} data-on={status || undefined} value={status} aria-label="Status" onChange={(e) => setParams({ status: e.target.value })}>
        <option value="">Everything you own</option>
        {STATUSES.filter(([s]) => s !== "have").map(([s, label]) => <option key={s} value={s}>{label}</option>)}
      </select>
      {tags.length > 0 && (
        <select className={chip} data-on={tag || undefined} value={tag} aria-label="Tag" onChange={(e) => setParams({ tag: e.target.value })}>
          <option value="">Any tag</option>
          {tags.map((t) => <option key={t}>{t}</option>)}
        </select>
      )}
      {filtered && <button type="button" className="h-10 shrink-0 px-2 text-sm font-semibold text-wing" onClick={clear}>Clear</button>}
      <span className="ml-auto flex shrink-0 items-center gap-2">
        <select className={chip} value={sort} aria-label="Sort by" onChange={(e) => setParams({ sort: e.target.value })}>
          {searching.trim() && <option value="best">Best match</option>}
          {SORTS.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>
        <button type="button" aria-label={view === "grid" ? "Show as a list" : "Show as a grid"} title={view === "grid" ? "List" : "Grid"} onClick={() => setParams({ view: view === "grid" ? "list" : "" })} className="grid size-10 place-items-center rounded-full border border-line bg-card">
          {view === "grid" ? <List className="size-4.5" /> : <LayoutGrid className="size-4.5" />}
        </button>
        <button type="button" aria-pressed={!!picked} aria-label="Select several" title="Select several" onClick={() => setPicked(picked ? null : new Set())} className="grid size-10 place-items-center rounded-full border border-line bg-card aria-pressed:border-wing aria-pressed:bg-wing-soft">
          <CheckSquare className="size-4.5" />
        </button>
      </span>
    </div>

    {shown.length === 0
      ? <NothingFound query={query} onClear={clear} />
      : <Items key={`${category}|${placeId}|${status}|${tag}|${sort}|${view}`} items={shown} view={view} picked={picked} setPicked={setPicked} />}
    {picked && <Bulk picked={picked} shown={shown} setPicked={setPicked} />}
  </>;
}

/** The list, a screenful or two at a time. */
function Items({ items, view, picked, setPicked }: { items: Item[]; view: "grid" | "list"; picked: Set<string> | null; setPicked: (s: Set<string> | null) => void }) {
  const [count, setCount] = useState(PAGE);
  const end = useRef<HTMLDivElement>(null);
  const more = items.length > count;
  useEffect(() => {
    if (!more || !end.current) return;
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) setCount((c) => c + PAGE); }, { rootMargin: "800px" });
    seen.observe(end.current);
    return () => seen.disconnect();
  }, [more, count]);

  const pick = (id: string) => {
    const next = new Set(picked);
    if (!next.delete(id)) next.add(id);
    setPicked(next);
  };
  const some = items.slice(0, count);
  return <>
    {view === "grid"
      ? (
        <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {some.map((i) => <li key={i.id}><ItemCard item={i} picking={!!picked} picked={!!picked?.has(i.id)} onPick={() => pick(i.id)} /></li>)}
        </ul>
      )
      : <Rows items={some} picked={picked} pick={pick} />}
    {more && <div ref={end} className="h-10" />}
  </>;
}

function Rows({ items, picked, pick }: { items: Item[]; picked: Set<string> | null; pick: (id: string) => void }) {
  const { places } = useStuff();
  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-card">
      <table className="w-full text-left">
        <thead className="border-b border-line text-sm text-muted">
          <tr>
            {picked && <th className="w-10 pl-4"><span className="sr-only">Selected</span></th>}
            <th className="px-4 py-2.5 font-semibold">Name</th>
            <th className="hidden px-4 font-semibold sm:table-cell">Category</th>
            <th className="hidden px-4 font-semibold md:table-cell">Place</th>
            <th className="px-4 text-right font-semibold">Worth</th>
            <th className="hidden px-4 text-right font-semibold lg:table-cell">Priced</th>
          </tr>
        </thead>
        <tbody>
          {items.map((i) => {
            const w = worth(i);
            const v = latest(i);
            return (
              <tr key={i.id} className="border-b border-line last:border-0 hover:bg-sunk">
                {picked && <td className="pl-4"><input type="checkbox" className="size-5 accent-wing" aria-label={`Select ${i.name}`} checked={picked.has(i.id)} onChange={() => pick(i.id)} /></td>}
                <td className="px-4 py-2">
                  <ItemLink id={i.id} className="flex items-center gap-3 rounded-lg">
                    <span className="size-11 shrink-0 overflow-hidden rounded-lg border border-line"><Photo item={i} /></span>
                    <span className="min-w-0">
                      <span className="line-clamp-2 font-semibold">{i.name || "Unnamed"}{i.qty > 1 && <span className="font-normal text-muted"> × {i.qty}</span>}</span>
                      {i.status !== "have" && <span className="text-sm text-muted">{i.status === "lent" && i.lentTo ? `Lent to ${i.lentTo}` : statusLabel(i.status)}</span>}
                    </span>
                  </ItemLink>
                </td>
                <td className="hidden px-4 text-muted sm:table-cell">{i.category}</td>
                <td className="hidden px-4 text-muted md:table-cell">{placeName(places, i.placeId)}</td>
                <td className="px-4 text-right font-semibold tabular-nums">{w === null ? <span className="font-normal text-muted">–</span> : <Money n={w} />}</td>
                <td className="hidden px-4 text-right text-sm whitespace-nowrap text-muted lg:table-cell">{v && showDay(v.at)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function NothingFound({ query, onClear }: { query: string; onClear: () => void }) {
  const text = query.trim();
  return (
    <div className="rounded-2xl border border-dashed border-line px-6 py-14 text-center">
      <p className="text-lg font-semibold">{text ? `Nothing matches “${text}”` : "Nothing matches those filters"}</p>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <button type="button" className="btn" onClick={onClear}>Show everything</button>
        {text && <button type="button" className="btn btn-main" onClick={() => openAdd({ tab: "text", text })}>Add “{text.length > 30 ? `${text.slice(0, 30)}…` : text}”</button>}
      </div>
    </div>
  );
}

/** What to do with the things that are ticked. */
function Bulk({ picked, shown, setPicked }: { picked: Set<string>; shown: Item[]; setPicked: (s: Set<string> | null) => void }) {
  const [asking, setAsking] = useState<"place" | "category" | "tag" | null>(null);
  const [value, setValue] = useState("");
  const ids = [...picked];
  const count = `${ids.length} ${ids.length === 1 ? "thing" : "things"}`;
  const all = shown.length > 0 && shown.every((i) => picked.has(i.id));

  const apply = (e: React.FormEvent) => {
    e.preventDefault();
    const v = value.trim();
    if (asking === "place") {
      const placeId = v ? placeNamed(v) : "";
      void editItems(ids, () => ({ placeId }));
      toast(v ? `Moved ${count} to ${v}` : `Took ${count} out of their places`);
    } else if (asking === "category") {
      void editItems(ids, () => ({ category: v }));
      toast(`Changed the category of ${count}`);
    } else if (v) {
      const tags = v.toLowerCase().split(",").map((t) => t.trim().replace(/^#/, "")).filter(Boolean);
      void editItems(ids, (i) => ({ tags: [...new Set([...i.tags, ...tags])] }));
      toast(`Tagged ${count}`);
    }
    setAsking(null);
    setPicked(null);
  };
  const ask = (what: typeof asking) => { setValue(""); setAsking(what); };
  const trash = () => {
    void trashItems(ids);
    toast(`Moved ${count} to the trash`, { action: { label: "Undo", run: () => void restoreItems(ids) } });
    setPicked(null);
  };

  return <>
    <div className="no-print fixed inset-x-0 bottom-20 z-30 mx-auto w-fit max-w-[calc(100vw-1rem)] rounded-2xl border border-line bg-card p-2 shadow-xl md:bottom-6">
      <div className="flex flex-wrap items-center justify-center gap-1">
        <button type="button" className="btn btn-quiet btn-small" onClick={() => setPicked(new Set(all ? [] : shown.map((i) => i.id)))}>{all ? "Select none" : `Select all ${shown.length}`}</button>
        <span className="px-2 text-sm font-semibold">{ids.length} selected</span>
        <button type="button" className="btn btn-small" disabled={!ids.length} onClick={() => ask("place")}>Move</button>
        <button type="button" className="btn btn-small" disabled={!ids.length} onClick={() => ask("category")}>Category</button>
        <button type="button" className="btn btn-small" disabled={!ids.length} onClick={() => ask("tag")}>Tag</button>
        <button type="button" className="btn btn-small" disabled={!ids.length} onClick={() => { void checkPrices(ids); setPicked(null); }}>Check prices</button>
        <button type="button" className="btn btn-small btn-bad" disabled={!ids.length} onClick={trash}>Trash</button>
        <button type="button" className="btn btn-quiet btn-small" onClick={() => setPicked(null)}>Done</button>
      </div>
    </div>
    {asking && (
      <Dialog small title={asking === "place" ? `Move ${count}` : asking === "category" ? `Change the category of ${count}` : `Tag ${count}`} onClose={() => setAsking(null)}>
        <form onSubmit={apply} className="flex gap-2 p-5">
          {asking === "place" ? <PlaceInput value={value} onChange={setValue} aria-label="Place" />
            : <input className="field" autoFocus value={value} onChange={(e) => setValue(e.target.value)} aria-label={asking === "tag" ? "Tags" : "Category"}
              list={asking === "tag" ? "magpie-tags" : "magpie-categories"} placeholder={asking === "tag" ? "camping, fragile" : "Tools"} />}
          <button type="submit" className="btn btn-main">{asking === "place" ? "Move" : asking === "tag" ? "Tag" : "Change"}</button>
        </form>
      </Dialog>
    )}
  </>;
}

/** The first visit: three ways in, plus the two things worth connecting. */
function Welcome() {
  const ai = useAi();
  const sync = useSync();
  const { items } = useStuff();
  const ways = [
    { Icon: Camera, name: "Snap a photo", text: "One thing, or a whole shelf at once. AI names each one and prices it.", go: () => openAdd({ tab: "photos" }) },
    { Icon: Tags, name: "Type or paste a list", text: "Write it however you like, one thing or two hundred.", go: () => openAdd({ tab: "text" }) },
    { Icon: PenLine, name: "Fill it in yourself", text: "Every detail by hand. No AI needed.", go: () => openAdd({ tab: "hand" }) },
  ];
  return (
    <div className="mx-auto max-w-3xl py-4 md:py-10">
      <Bird className="mb-4 size-24 rounded-2xl dark:bg-[#dfe9e6]" />
      <h1 className="font-display text-4xl font-bold tracking-tight text-balance md:text-5xl">Know what you own, and what it’s worth</h1>
      <p className="mt-3 max-w-xl text-lg text-muted">
        {items.size ? "Nothing here right now. Anything you deleted lately is in the trash, under Settings." : "Magpies collect shiny things. Add your first one."}
      </p>
      <div className="mt-8 grid gap-3 md:grid-cols-3">
        {ways.map(({ Icon, name, text, go }) => (
          <button key={name} type="button" onClick={go} className="flex flex-col items-start rounded-2xl border border-line bg-card p-5 text-left transition-colors hover:border-wing">
            <Icon className="size-7 text-wing" aria-hidden />
            <span className="mt-3 block font-display text-lg font-bold">{name}</span>
            <span className="mt-1 block text-muted">{text}</span>
          </button>
        ))}
      </div>
      <div className="mt-8 divide-y divide-line rounded-2xl border border-line bg-card">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 p-5">
          <p className="min-w-52 flex-1"><strong>Your AI.</strong> <span className="text-muted">{ai.ready ? `${ai.label} is set up.` : "Claude, ChatGPT or Gemini, on your own API key."}</span></p>
          <button type="button" className="btn btn-small" onClick={() => openAiSetup()}><KeyRound className="size-4" />{ai.ready ? "Change" : "Add a key"}</button>
        </div>
        {(sync.phase === "off" || sync.phase === "on") && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 p-5">
            <p className="min-w-52 flex-1"><strong>Your devices.</strong> <span className="text-muted">{sync.phase === "on" ? `Syncing with ${sync.account?.email ?? "Google Drive"}.` : "Connect Google to keep your stuff, settings and keys the same everywhere."}</span></p>
            {sync.phase === "off" && <a className="btn btn-small" href={connectUrl("/stuff")}>Connect Google</a>}
          </div>
        )}
      </div>
    </div>
  );
}
