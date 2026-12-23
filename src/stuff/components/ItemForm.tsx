"use client";

import { useState } from "react";
import { CONDITIONS } from "@stuff/lib/categories";
import { latest, placeName } from "@stuff/lib/items";
import { readMoney } from "@stuff/lib/money";
import { placeNamed, useStuff } from "@stuff/lib/store";
import type { Condition, Item, Valuation } from "@stuff/lib/types";
import { PlaceInput, Suggestions } from "./PlaceInput";
import { Field } from "./ui";
import { useCurrency } from "./ItemCard";

const amount = (n: number | null | undefined) => (n === null || n === undefined ? "" : String(n));

/** A price someone typed, as a valuation. Null when it says nothing new. */
export function typedValuation(item: Item, worth: string, replace: string, now: number): Valuation | null {
  const mid = readMoney(worth);
  const fresh = readMoney(replace);
  const last = latest(item);
  if (mid === null && fresh === null) return null;
  if (last && mid === last.mid && fresh === last.replace) return null;
  // Changing only the cost new keeps the range the AI worked out
  const same = last && mid === last.mid;
  return { at: now, low: same ? last.low : (mid ?? 0), mid: mid ?? 0, high: same ? last.high : (mid ?? 0), replace: fresh, by: "you" };
}

/** Every detail of one item. The parent supplies the photos and the buttons, tied in by the form's id. */
export function ItemForm({ id, item, onSave }: { id: string; item: Item; onSave: (changes: Partial<Item>) => void }) {
  const { places } = useStuff();
  const currency = useCurrency();
  const [f, setF] = useState(() => ({
    name: item.name, category: item.category, place: placeName(places, item.placeId), qty: String(item.qty), condition: item.condition as string,
    worth: amount(latest(item)?.mid), replace: amount(latest(item)?.replace), brand: item.brand, model: item.model, serial: item.serial,
    paid: amount(item.paid), boughtOn: item.boughtOn, boughtFrom: item.boughtFrom, warrantyUntil: item.warrantyUntil,
    tags: item.tags.join(", "), about: item.about, notes: item.notes,
  }));
  type Key = keyof typeof f;
  const set = (k: Key) => (e: { target: { value: string } }) => setF((old) => ({ ...old, [k]: e.target.value }));
  const input = (k: Key, more: React.InputHTMLAttributes<HTMLInputElement> = {}) => <input className="field" value={f[k]} onChange={set(k)} {...more} />;
  const each = Number(f.qty) > 1 ? " each" : "";

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const priced = typedValuation(item, f.worth, f.replace, Date.now());
    onSave({
      name: f.name.trim(), category: f.category.trim(), placeId: f.place.trim() ? placeNamed(f.place) : "", qty: Math.max(1, Math.min(9999, Math.round(Number(f.qty)) || 1)),
      condition: f.condition as Condition, brand: f.brand.trim(), model: f.model.trim(), serial: f.serial.trim(), paid: readMoney(f.paid),
      boughtOn: f.boughtOn, boughtFrom: f.boughtFrom.trim(), warrantyUntil: f.warrantyUntil,
      tags: [...new Set(f.tags.toLowerCase().split(",").map((t) => t.trim().replace(/^#/, "")).filter(Boolean))],
      about: f.about.trim(), notes: f.notes.trim(), ...(priced ? { values: [...item.values, priced] } : {}),
    });
  };

  return (
    <form id={id} onSubmit={submit} className="grid grid-cols-2 gap-4">
      <Suggestions />
      <Field label="Name" className="col-span-2">{input("name", { required: true, maxLength: 200, autoFocus: !item.name })}</Field>
      <Field label="Category">{input("category", { list: "magpie-categories" })}</Field>
      <Field label="Quantity">{input("qty", { type: "number", min: 1, max: 9999, inputMode: "numeric" })}</Field>
      <Field label="Place" className="col-span-2"><PlaceInput value={f.place} onChange={(place) => setF((old) => ({ ...old, place }))} /></Field>
      <Field label={`Worth${each} (${currency})`}>{input("worth", { inputMode: "decimal", placeholder: "Used, today" })}</Field>
      <Field label={`Cost new${each} (${currency})`}>{input("replace", { inputMode: "decimal", placeholder: "To replace it" })}</Field>
      <Field label="Brand">{input("brand")}</Field>
      <Field label="Model">{input("model")}</Field>
      <Field label="Serial number">{input("serial", { autoComplete: "off", spellCheck: false })}</Field>
      <Field label="Condition">
        <select className="field" value={f.condition} onChange={set("condition")}>
          <option value="">Not sure</option>
          {CONDITIONS.map(([c, label]) => <option key={c} value={c}>{label}</option>)}
        </select>
      </Field>
      <Field label={`Paid${each} (${currency})`}>{input("paid", { inputMode: "decimal" })}</Field>
      <Field label="Bought on">{input("boughtOn", { type: "date" })}</Field>
      <Field label="Bought from">{input("boughtFrom")}</Field>
      <Field label="Warranty until">{input("warrantyUntil", { type: "date" })}</Field>
      <Field label="Tags" className="col-span-2">{input("tags", { placeholder: "camping, fragile", autoCapitalize: "off" })}</Field>
      <Field label="Description" className="col-span-2"><textarea className="field" rows={3} value={f.about} onChange={set("about")} /></Field>
      <Field label="Notes" className="col-span-2"><textarea className="field" rows={3} value={f.notes} onChange={set("notes")} /></Field>
    </form>
  );
}
