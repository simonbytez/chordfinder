"use client";

import { CATEGORIES } from "@stuff/lib/categories";
import { placeName } from "@stuff/lib/items";
import { useStuff } from "@stuff/lib/store";

/** Every place as a path, for picking from. */
export function usePlacePaths(): { id: string; path: string }[] {
  const { places, placeList } = useStuff();
  return placeList.map((p) => ({ id: p.id, path: placeName(places, p.id) })).sort((a, b) => a.path.localeCompare(b.path, undefined, { numeric: true }));
}

/** The suggestions the place and category boxes share. Rendered once per form. */
export function Suggestions() {
  const paths = usePlacePaths();
  const { list } = useStuff();
  const categories = [...new Set(list.map((i) => i.category).filter(Boolean))];
  const tags = [...new Set(list.flatMap((i) => i.tags))].sort();
  return <>
    <datalist id="magpie-places">{paths.map((p) => <option key={p.id} value={p.path} />)}</datalist>
    <datalist id="magpie-categories">{[...new Set([...CATEGORIES, ...categories])].map((c) => <option key={c} value={c} />)}</datalist>
    <datalist id="magpie-tags">{tags.map((t) => <option key={t} value={t} />)}</datalist>
  </>;
}

/** A place by name. One that doesn't exist yet is made when the form is saved. */
export function PlaceInput({ value, onChange, placeholder = "Garage › Shelf 2", ...rest }: { value: string; onChange: (v: string) => void; placeholder?: string; "aria-label"?: string }) {
  return <input className="field" list="magpie-places" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} {...rest} />;
}
