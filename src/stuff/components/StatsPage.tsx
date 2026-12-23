"use client";

import { FileText, Globe } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { isoDay, showDay } from "@stuff/lib/dates";
import { owned, placeName, worth, type Basis } from "@stuff/lib/items";
import { money, range } from "@stuff/lib/money";
import { checkPrices } from "@stuff/lib/pricing";
import { byCategory, byPlace, history, looseEnds, movers, sales, totals, type LooseEnd, type Mover, type Slice } from "@stuff/lib/stats";
import { useStuff } from "@stuff/lib/store";
import type { Item } from "@stuff/lib/types";
import { openAdd } from "@stuff/lib/ui-state";
import { Bars, ChartCard, LineChart } from "./charts";
import { ItemLink, Money, Photo, useCurrency } from "./ItemCard";
import { Card, PageTitle, Segments } from "./ui";

export function StatsPage() {
  const { list, places } = useStuff();
  const currency = useCurrency();
  const [basis, setBasis] = useState<Basis>("sell");
  const [now] = useState(() => Date.now());

  const mine = useMemo(() => list.filter(owned), [list]);
  const sum = useMemo(() => totals(mine, basis), [mine, basis]);
  const points = useMemo(() => history(list, basis, now), [list, basis, now]);
  const categories = useMemo(() => byCategory(mine, basis), [mine, basis]);
  const spots = useMemo(() => byPlace(mine, places, basis), [mine, places, basis]);
  const moved = useMemo(() => movers(mine), [mine]);
  const ends = useMemo(() => looseEnds(mine, places, now, isoDay(now)), [mine, places, now]);
  const sold = useMemo(() => sales(list), [list]);
  const best = useMemo(() => mine.filter((i) => worth(i, basis)).sort((a, b) => (worth(b, basis) ?? 0) - (worth(a, basis) ?? 0)).slice(0, 6), [mine, basis]);
  const lent = mine.filter((i) => i.status === "lent");

  if (!mine.length) {
    return <>
      <PageTitle title="Stats">There’s nothing to add up yet.</PageTitle>
      <button type="button" className="btn btn-main" onClick={() => openAdd()}>Add stuff</button>
    </>;
  }

  const unpriced = mine.length - sum.priced;
  const gain = sum.paidNow - sum.paid;
  const sliceTable = (first: string, slices: Slice[]) => ({ head: [first, "Things", "Worth"], rows: slices.map((s) => [s.label, s.count, money(s.total, currency)]) });

  return <>
    <PageTitle title="Stats" side={<Segments label="Count it at" value={basis} onChange={setBasis} options={[["sell", "What it’d sell for"], ["replace", "Cost to replace"]]} />} />
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-6">
      <Card className="lg:col-span-2">
        <p className="text-muted">{basis === "sell" ? "All of it would sell for about" : "Buying it all again would cost about"}</p>
        <p className="mt-3"><span className="price-tag text-5xl"><Money n={sum.total} /></span></p>
        {basis === "sell" && sum.low !== sum.high && <p className="mt-3">Likely {range(sum.low, sum.high, currency)}.</p>}
        <p className="mt-3 text-muted">
          {sum.things} {sum.things === 1 ? "thing" : "things"}
          {unpriced > 0 && <>, with <Link href="/stuff?q=no:price" className="text-wing underline underline-offset-2">{unpriced} not priced yet</Link></>}.
          {basis === "replace" && " Anything without a price for a new one counts at what it’d sell for."}
        </p>
        <dl className="mt-5 space-y-3 border-t border-line pt-4">
          {sum.paidCount > 0 && <div><dt className="text-sm text-muted">Against what you paid{sum.paidCount < mine.length && ` for ${sum.paidCount} of them`}</dt><dd className="text-lg font-semibold">{Math.round(gain) === 0 ? "About even" : <><Money n={Math.abs(gain)} /> {gain > 0 ? "more" : "less"}</>}</dd></div>}
          {lent.length > 0 && <div><dt className="text-sm text-muted">Lent out</dt><dd className="text-lg font-semibold"><Link href="/stuff?status=lent" className="hover:underline">{lent.length} {lent.length === 1 ? "thing" : "things"}</Link></dd></div>}
          {sold.count > 0 && <div><dt className="text-sm text-muted">Made from selling {sold.count}</dt><dd className="text-lg font-semibold"><Money n={sold.total} /></dd></div>}
        </dl>
      </Card>

      <ChartCard title="Over time" className="lg:col-span-4" table={{ head: ["Day", "Worth"], rows: [...points].reverse().map((p) => [showDay(p.at), money(p.total, currency)]) }}>
        {points.length > 1
          ? <LineChart points={points} currency={currency} label="What your stuff is worth" />
          : <p className="grid min-h-48 place-items-center text-center text-muted">This fills in as you add things and prices change.<br />Come back in a day or two.</p>}
      </ChartCard>

      <ChartCard title="By category" className="lg:col-span-3" table={sliceTable("Category", categories)}>
        <Bars slices={categories} currency={currency} href={(s) => `/stuff?category=${encodeURIComponent(s.key)}`} />
      </ChartCard>
      <ChartCard title="By place" className="lg:col-span-3" table={sliceTable("Place", spots)}>
        <Bars slices={spots} currency={currency} href={(s) => `/stuff?place=${s.key}`} />
      </ChartCard>

      {best.length > 0 && (
        <Card className="lg:col-span-3">
          <h2 className="mb-2 font-display text-lg font-bold">Worth the most</h2>
          <ul>{best.map((i) => <Line key={i.id} item={i} note={placeName(places, i.placeId) || i.category}><Money n={worth(i, basis) ?? 0} /></Line>)}</ul>
        </Card>
      )}
      {ends.length > 0 && (
        <Card className="lg:col-span-3">
          <h2 className="mb-2 font-display text-lg font-bold">Loose ends</h2>
          <ul className="divide-y divide-line">{ends.map((e) => <End key={e.id} end={e} />)}</ul>
        </Card>
      )}
      {moved.up.length > 0 && <Moved title="Worth more than you paid" all={moved.up} />}
      {moved.down.length > 0 && <Moved title="Lost the most value" all={moved.down} />}
    </div>
    <p className="mt-6"><Link href="/stuff/report" className="btn"><FileText className="size-4.5" />Make an insurance report</Link></p>
  </>;
}

function Line({ item, note, children }: { item: Item; note: string; children: React.ReactNode }) {
  return (
    <li>
      <ItemLink id={item.id} className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-sunk">
        <span className="size-11 shrink-0 overflow-hidden rounded-lg border border-line"><Photo item={item} /></span>
        <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{item.name}</span><span className="block truncate text-sm text-muted">{note}</span></span>
        <span className="font-semibold tabular-nums">{children}</span>
      </ItemLink>
    </li>
  );
}

function Moved({ title, all }: { title: string; all: Mover[] }) {
  const currency = useCurrency();
  return (
    <Card className="lg:col-span-3">
      <h2 className="mb-2 font-display text-lg font-bold">{title}</h2>
      <ul>{all.map(({ item, change }) => (
        <Line key={item.id} item={item} note={`Paid ${money((item.paid ?? 0) * item.qty, currency)}, now ${money(worth(item) ?? 0, currency)}`}>
          {change > 0 ? "+" : "−"}<Money n={Math.abs(change)} />
        </Line>
      ))}</ul>
    </Card>
  );
}

const SEE: Record<string, string> = { overdue: "/stuff?q=is:overdue", price: "/stuff?q=no:price", photo: "/stuff?q=no:photo", place: "/stuff?place=none" };

function End({ end }: { end: LooseEnd }) {
  const canPrice = end.id === "price" || end.id === "stale";
  return (
    <li>
      <details>
        <summary className="flex items-center gap-3 rounded-lg py-2.5 [&::-webkit-details-marker]:hidden">
          <strong className="min-w-8 text-right font-display text-xl tabular-nums">{end.items.length}</strong>
          <span className="flex-1">{end.label}</span>
          {canPrice && <button type="button" className="btn btn-small" onClick={(e) => { e.preventDefault(); void checkPrices(end.items.map((i) => i.id)); }}><Globe className="size-4" />Check prices</button>}
        </summary>
        <p className="pb-3 pl-11">
          {end.items.slice(0, 15).map((i, n) => <span key={i.id}>{n > 0 && ", "}<ItemLink id={i.id} className="text-wing underline underline-offset-2">{i.name || "Unnamed"}</ItemLink></span>)}
          {end.items.length > 15 && (SEE[end.id] ? <>, <Link href={SEE[end.id]} className="font-semibold">and {end.items.length - 15} more</Link></> : `, and ${end.items.length - 15} more`)}
        </p>
      </details>
    </li>
  );
}
