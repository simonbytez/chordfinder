"use client";

import { MapPin, Pencil, Plus, QrCode } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { owned, placeAndInside, placeName, worth } from "@stuff/lib/items";
import { removePlace, savePlace, useStuff } from "@stuff/lib/store";
import type { Item, Place } from "@stuff/lib/types";
import { toast } from "@stuff/lib/ui-state";
import { Money, PhotoById } from "./ItemCard";
import { usePlacePaths } from "./PlaceInput";
import { Dialog, Field, IconButton, PageTitle } from "./ui";

type Editing = { id?: string; parentId: string };
type Node = { place: Place; inside: Node[]; items: Item[]; total: number };

const byName = (a: Place, b: Place) => a.name.localeCompare(b.name, undefined, { numeric: true });

function tree(placeList: Place[], items: Item[]): Node[] {
  const at = new Map<string, Item[]>();
  for (const i of items) at.set(i.placeId, [...(at.get(i.placeId) ?? []), i]);
  const known = new Set(placeList.map((p) => p.id));
  const seen = new Set<string>();
  const build = (place: Place): Node => {
    seen.add(place.id);
    const inside = placeList.filter((p) => p.parentId === place.id && !seen.has(p.id)).sort(byName).map(build);
    const all = [...(at.get(place.id) ?? []), ...inside.flatMap((n) => n.items)];
    return { place, inside, items: all, total: all.reduce((n, i) => n + (worth(i) ?? 0), 0) };
  };
  const top = placeList.filter((p) => !p.parentId || !known.has(p.parentId)).sort(byName).map(build);
  // Two devices can each put one place inside the other; show those at the top so they can be fixed
  return [...top, ...placeList.filter((p) => !seen.has(p.id)).sort(byName).flatMap((p) => (seen.has(p.id) ? [] : [build(p)]))];
}

export function PlacesPage() {
  const { list, placeList } = useStuff();
  const [editing, setEditing] = useState<Editing | null>(null);
  const nodes = useMemo(() => tree(placeList, list.filter(owned)), [placeList, list]);
  const add = <button type="button" className="btn btn-main" onClick={() => setEditing({ parentId: "" })}><Plus className="size-5" />Add a place</button>;

  return <>
    <PageTitle title="Places" side={placeList.length > 0 && <div className="flex gap-2"><Link href="/stuff/labels" className="btn"><QrCode className="size-4.5" />Print labels</Link>{add}</div>}>
      Rooms, shelves, boxes, a storage unit. Put one inside another, as deep as you like.
    </PageTitle>
    {placeList.length === 0
      ? (
        <div className="rounded-2xl border border-dashed border-line px-6 py-14 text-center">
          <MapPin className="mx-auto size-8 text-muted" aria-hidden />
          <p className="mt-3 text-lg font-semibold">No places yet</p>
          <p className="mx-auto mt-1 mb-5 max-w-md text-muted">Each one can have a QR label. Stick it on a box, and scanning it shows what’s inside without opening it.</p>
          {add}
        </div>
      )
      : <div className="gap-4 lg:columns-2">{nodes.map((n) => <Top key={n.place.id} node={n} onEdit={setEditing} />)}</div>}
    {editing && <EditPlace {...editing} onClose={() => setEditing(null)} />}
  </>;
}

const count = (items: Item[]) => items.reduce((n, i) => n + i.qty, 0);

function Top({ node, onEdit }: { node: Node; onEdit: (e: Editing) => void }) {
  const covers = node.items.filter((i) => i.photos.length).slice(0, 5);
  return (
    <section className="mb-4 break-inside-avoid rounded-2xl border border-line bg-card p-4">
      <Row node={node} onEdit={onEdit} top />
      {node.place.note && <p className="mt-1 text-muted">{node.place.note}</p>}
      {covers.length > 0 && (
        <Link href={`/stuff?place=${node.place.id}`} className="mt-3 grid grid-cols-5 gap-1.5 rounded-lg" tabIndex={-1} aria-hidden>
          {covers.map((i) => <span key={i.id} className="aspect-square overflow-hidden rounded-lg"><PhotoById id={i.photos[0]} alt="" /></span>)}
        </Link>
      )}
      {node.inside.length > 0 && <div className="mt-2 border-t border-line pt-2"><Inside nodes={node.inside} onEdit={onEdit} /></div>}
    </section>
  );
}

function Inside({ nodes, onEdit }: { nodes: Node[]; onEdit: (e: Editing) => void }) {
  return (
    <ul>
      {nodes.map((n) => (
        <li key={n.place.id}>
          <Row node={n} onEdit={onEdit} />
          {n.inside.length > 0 && <div className="ml-2 border-l border-line pl-3"><Inside nodes={n.inside} onEdit={onEdit} /></div>}
        </li>
      ))}
    </ul>
  );
}

function Row({ node: { place, items, total }, onEdit, top }: { node: Node; onEdit: (e: Editing) => void; top?: boolean }) {
  const n = count(items);
  return (
    <div className="flex items-center gap-1">
      <Link href={`/stuff?place=${place.id}`} className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3 rounded-lg py-1 hover:text-wing">
        <span className={top ? "font-display text-xl font-bold" : "font-semibold"}>{place.name}</span>
        <span className="text-sm text-muted">{n ? <>{n} {n === 1 ? "thing" : "things"}{total > 0 && <>, <Money n={total} /></>}</> : "Empty"}</span>
      </Link>
      <IconButton label={`Add a place inside ${place.name}`} onClick={() => onEdit({ parentId: place.id })}><Plus className="size-4.5" /></IconButton>
      <IconButton label={`Edit ${place.name}`} onClick={() => onEdit({ id: place.id, parentId: place.parentId })}><Pencil className="size-4" /></IconButton>
    </div>
  );
}

function EditPlace({ id, parentId, onClose }: Editing & { onClose: () => void }) {
  const { places, placeList } = useStuff();
  const paths = usePlacePaths();
  const place = id ? places.get(id) : undefined;
  const [name, setName] = useState(place?.name ?? "");
  const [note, setNote] = useState(place?.note ?? "");
  const [parent, setParent] = useState(placeName(places, parentId) ? parentId : "");
  const [removing, setRemoving] = useState(false);
  // A place can't go inside itself or anything it holds
  const own = id ? placeAndInside(placeList, id) : new Set<string>();

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    savePlace({ ...(id ? { id } : {}), name: name.trim(), note: note.trim(), parentId: parent });
    onClose();
  };
  if (removing && place) {
    const up = placeName(places, place.parentId);
    return (
      <Dialog title={`Remove ${place.name}?`} onClose={onClose} small footer={<>
        <button type="button" className="btn" onClick={() => setRemoving(false)}>Keep it</button>
        <button type="button" className="btn btn-bad" onClick={() => { removePlace(place.id); toast(`Removed ${place.name}`); onClose(); }}>Remove the place</button>
      </>}>
        <p className="p-5">Your stuff stays. Whatever’s in {place.name} {up ? `moves up to ${up}` : "will have no place"}.</p>
      </Dialog>
    );
  }
  return (
    <Dialog title={place ? "Edit place" : "Add a place"} onClose={onClose} small footer={<>
      {place && <button type="button" className="btn btn-quiet btn-bad mr-auto" onClick={() => setRemoving(true)}>Remove</button>}
      {place && <Link href={`/stuff/labels?place=${place.id}`} className="btn"><QrCode className="size-4.5" />Label</Link>}
      <button type="submit" form="edit-place" className="btn btn-main" disabled={!name.trim()}>Save</button>
    </>}>
      <form id="edit-place" onSubmit={save} className="space-y-4 p-5">
        <Field label="Name"><input className="field" autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Garage" /></Field>
        <Field label="Inside">
          <select className="field" value={parent} onChange={(e) => setParent(e.target.value)}>
            <option value="">Nothing, it’s its own place</option>
            {paths.filter((p) => !own.has(p.id)).map((p) => <option key={p.id} value={p.id}>{p.path}</option>)}
          </select>
        </Field>
        <Field label="Note"><input className="field" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Blue bin, top shelf" /></Field>
      </form>
    </Dialog>
  );
}
