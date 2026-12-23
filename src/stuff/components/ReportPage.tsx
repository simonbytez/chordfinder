"use client";

import { Printer } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { conditionLabel } from "@stuff/lib/categories";
import { showDay } from "@stuff/lib/dates";
import { latest, owned, placeName, worth } from "@stuff/lib/items";
import { readMoney } from "@stuff/lib/money";
import { totals } from "@stuff/lib/stats";
import { useStuff } from "@stuff/lib/store";
import type { Item } from "@stuff/lib/types";
import { Money, PhotoById } from "./ItemCard";
import { Field, PageTitle } from "./ui";

/** A list for an insurer: what there is, where, and what it costs to replace. */
export function ReportPage() {
  const { list, places } = useStuff();
  const [who, setWho] = useState("");
  const [over, setOver] = useState("");
  const [photos, setPhotos] = useState(true);
  const [now] = useState(() => Date.now());
  const min = readMoney(over) ?? 0;

  const items = useMemo(() => list.filter((i) => owned(i) && (worth(i, "replace") ?? 0) >= min), [list, min]);
  const groups = useMemo(() => {
    const by = new Map<string, Item[]>();
    for (const i of items) {
      const place = placeName(places, i.placeId);
      by.set(place, [...(by.get(place) ?? []), i]);
    }
    return [...by].map(([place, all]) => ({ place, all: all.sort((a, b) => (worth(b, "replace") ?? 0) - (worth(a, "replace") ?? 0)), total: totals(all, "replace").total }))
      .sort((a, b) => Number(!a.place) - Number(!b.place) || a.place.localeCompare(b.place, undefined, { numeric: true }));
  }, [items, places]);
  const sum = totals(items, "replace");
  const missing = items.filter((i) => !latest(i)?.replace).length;

  return <>
    <div className="no-print">
      <PageTitle title="Insurance report" side={<button type="button" className="btn btn-main" disabled={!items.length} onClick={() => window.print()}><Printer className="size-4.5" />Print or save as PDF</button>}>
        What you own and what it would cost to replace. Keep a copy somewhere other than home.
      </PageTitle>
      <div className="mb-6 flex flex-wrap items-end gap-4 rounded-2xl border border-line bg-card p-4">
        <Field label="Name on the report" className="min-w-52 flex-1"><input className="field" value={who} onChange={(e) => setWho(e.target.value)} placeholder="Yours, or a policy number" /></Field>
        <Field label="Only things over" className="w-36"><input className="field" inputMode="decimal" value={over} onChange={(e) => setOver(e.target.value)} placeholder="Any price" /></Field>
        <label className="flex h-10.5 cursor-pointer items-center gap-2 font-semibold"><input type="checkbox" className="size-5 accent-wing" checked={photos} onChange={(e) => setPhotos(e.target.checked)} />Photos</label>
      </div>
      {missing > 0 && <p className="mb-6 text-muted">{missing} {missing === 1 ? "thing has" : "things have"} no price for a new one, so {missing === 1 ? "it’s" : "they’re"} listed at what {missing === 1 ? "it" : "they"} would sell for and marked with *. <Link href="/stuff" className="text-wing underline underline-offset-2">Checking prices online</Link> fills that in.</p>}
    </div>

    <article className="rounded-2xl border border-line bg-card p-5 md:p-8 print:border-0 print:p-0">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-ink pb-4">
        <div>
          <h2 className="font-display text-2xl font-bold">Home inventory</h2>
          <p className="text-muted">{who && <>{who}<br /></>}{showDay(now)}</p>
        </div>
        <p className="sm:text-right"><span className="block text-muted">{sum.things} {sum.things === 1 ? "item" : "items"}, replacement cost</span><strong className="font-display text-3xl"><Money n={sum.total} /></strong></p>
      </header>
      {groups.map(({ place, all, total }) => (
        <section key={place} className="mt-6">
          <h3 className="flex items-baseline justify-between gap-3 border-b border-line pb-1 font-display text-lg font-bold break-after-avoid"><span>{place || "No place given"}</span><span><Money n={total} /></span></h3>
          <ul>
            {all.map((i) => {
              const cost = worth(i, "replace");
              const facts = [
                [i.brand, i.model].filter(Boolean).join(" "), i.serial && `Serial ${i.serial}`, conditionLabel(i.condition) && `Condition: ${conditionLabel(i.condition).toLowerCase()}`,
                (i.boughtOn || i.boughtFrom) && `Bought ${[showDay(i.boughtOn), i.boughtFrom && `from ${i.boughtFrom}`].filter(Boolean).join(" ")}`,
              ].filter(Boolean);
              return (
                <li key={i.id} className="flex break-inside-avoid items-start gap-4 border-b border-line py-3">
                  {photos && <span className="size-20 shrink-0 overflow-hidden rounded-lg border border-line"><PhotoById id={i.photos[0]} alt="" category={i.category} /></span>}
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{i.name}{i.qty > 1 && ` × ${i.qty}`}</p>
                    <p className="text-sm text-muted">{facts.join(". ")}{i.paid !== null && <>{facts.length > 0 && ". "}Paid <Money n={i.paid} />{i.qty > 1 && " each"}</>}</p>
                    {i.about && <p className="text-sm text-muted">{i.about}</p>}
                  </div>
                  <p className="font-semibold tabular-nums">{cost === null ? "No price" : <><Money n={cost} />{!latest(i)?.replace && "*"}</>}</p>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      {!items.length && <p className="py-10 text-center text-muted">Nothing to list yet.</p>}
      <p className="mt-6 hidden text-sm text-muted print:block">{missing > 0 && "* No price for a new one, so this is what it would sell for used. "}Prices are estimates from the owner’s own records.</p>
    </article>
  </>;
}
