"use client";

// What's open on top of the page, and the messages at the bottom of it.
import { useSyncExternalStore } from "react";

export type Toast = { id: number; text: string; bad?: boolean; action?: { label: string; run: () => void } };
export type Adding = { tab: "photos" | "text" | "hand"; files?: File[]; text?: string };

type Ui = {
  adding: Adding | null;
  /** The AI set-up dialog, and what it was opened for. */
  aiSetup: { why: string } | null;
  toasts: Toast[];
};

const START: Ui = { adding: null, aiSetup: null, toasts: [] };
let state = START;
const listeners = new Set<() => void>();
let count = 0;

function set(next: Partial<Ui>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

export function useUi(): Ui {
  return useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, () => state, () => START);
}

export const openAdd = (adding: Adding = { tab: "photos" }) => set({ adding });
export const closeAdd = () => set({ adding: null });
export const openAiSetup = (why = "") => set({ aiSetup: { why } });
export const closeAiSetup = () => set({ aiSetup: null });

export function dismiss(id: number) {
  set({ toasts: state.toasts.filter((t) => t.id !== id) });
}

export function toast(text: string, more: Omit<Toast, "id" | "text"> = {}) {
  const id = ++count;
  set({ toasts: [...state.toasts.slice(-2), { id, text, ...more }] });
  setTimeout(() => dismiss(id), more.action || more.bad ? 8000 : 4000);
}
