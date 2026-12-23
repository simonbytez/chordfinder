"use client";

// The conversation on the Ask page. It lives outside the page, so an answer
// still arrives after you've gone to look at something else.
import { useSyncExternalStore } from "react";
import { answer, type Change, type Turn } from "./ai/tasks";
import { owned } from "./items";
import { editItems, getStuff, placeNamed } from "./store";
import type { Condition, Item, Status } from "./types";
import { aiContext } from "./use-ai";

export type Message =
  | { id: number; role: "user"; text: string }
  | { id: number; role: "assistant"; text: string; ids: string[]; changes: Change[]; left: number; before?: Map<string, Item>; dropped?: boolean };

type Chat = { messages: Message[]; busy: boolean; problem: string };
const START: Chat = { messages: [], busy: false, problem: "" };
let state = START;
let count = 0;
let stopper: AbortController | null = null;
const listeners = new Set<() => void>();

function set(next: Partial<Chat>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

export function useChat(): Chat {
  return useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, () => state, () => START);
}

/** Sends a question. False if it couldn't be, such as when there's no key yet. */
export function ask(text: string): boolean {
  if (state.busy) return false;
  const stop = new AbortController();
  const ctx = aiContext("Asking about your stuff", stop.signal);
  if (!ctx) return false;
  stopper = stop;
  set({ messages: [...state.messages, { id: ++count, role: "user", text }], busy: true, problem: "" });
  void (async () => {
    const { list, places } = getStuff();
    // Lent, for sale and sold things too: people ask about those
    const items = [...list].sort((a, b) => Number(owned(b)) - Number(owned(a)));
    const turns: Turn[] = state.messages.slice(-11).map(({ role, text: t }) => ({ role, text: t }));
    while (turns[0]?.role !== "user") turns.shift();
    try {
      const { answer: a, used } = await answer(ctx, items, places, turns);
      if (!stop.signal.aborted) set({ messages: [...state.messages, { id: ++count, role: "assistant", ...a, left: items.length - used }], busy: false });
    } catch (err) {
      if (!stop.signal.aborted) set({ busy: false, problem: err instanceof Error ? err.message : "That didn’t work. Try again." });
    }
  })();
  return true;
}

/** Drops the last question and hands it back, to try again or to fix. */
export function takeBack(): string {
  stopper?.abort();
  const last = state.messages[state.messages.length - 1];
  if (last?.role !== "user") return "";
  set({ messages: state.messages.slice(0, -1), busy: false, problem: "" });
  return last.text;
}

export function startOver() {
  stopper?.abort();
  set(START);
}

const edit = (id: number, change: object) => set({ messages: state.messages.map((m) => (m.id === id ? { ...m, ...change } : m)) });

/** Makes the changes an answer suggested. */
export function apply(message: Message) {
  if (message.role !== "assistant") return;
  const { items } = getStuff();
  const byItem = new Map<string, Change[]>();
  for (const c of message.changes) if (items.has(c.id)) byItem.set(c.id, [...(byItem.get(c.id) ?? []), c]);
  const before = new Map([...byItem.keys()].map((id) => [id, items.get(id) as Item]));
  void editItems(byItem.keys(), (item) => {
    const next: Partial<Item> = {};
    for (const { field, value } of byItem.get(item.id) ?? []) {
      if (field === "place") next.placeId = placeNamed(value);
      else if (field === "category") next.category = value;
      else if (field === "condition") next.condition = value as Condition;
      else if (field === "status") next.status = value as Status;
      else if (field === "quantity") next.qty = Number(value);
      else next.tags = [...new Set([...(next.tags ?? item.tags), value.toLowerCase().replace(/^#/, "")])];
    }
    return next;
  });
  edit(message.id, { before });
}

/** Puts back only what the answer changed, so edits made since are kept. */
export function undo(message: Message) {
  if (message.role !== "assistant" || !message.before) return;
  const { before } = message;
  void editItems(before.keys(), (now) => {
    const old = before.get(now.id) as Item;
    const fields = new Set(message.changes.filter((c) => c.id === now.id).map((c) => c.field));
    return {
      ...(fields.has("place") && { placeId: old.placeId }), ...(fields.has("category") && { category: old.category }),
      ...(fields.has("condition") && { condition: old.condition }), ...(fields.has("status") && { status: old.status }),
      ...(fields.has("quantity") && { qty: old.qty }), ...(fields.has("add_tag") && { tags: old.tags }),
    };
  });
  edit(message.id, { before: undefined });
}

export const drop = (message: Message) => edit(message.id, { dropped: true });
