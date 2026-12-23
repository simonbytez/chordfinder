"use client";

import { ArrowUp, Square } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Change } from "@stuff/lib/ai/tasks";
import { conditionLabel, statusLabel } from "@stuff/lib/categories";
import { apply, ask, drop, startOver, takeBack, undo, useChat, type Message } from "@stuff/lib/chat";
import { placeName, worth } from "@stuff/lib/items";
import { useStuff } from "@stuff/lib/store";
import type { Condition, Item, Status } from "@stuff/lib/types";
import { openAdd } from "@stuff/lib/ui-state";
import { useAi } from "@stuff/lib/use-ai";
import { ItemLink, Money, Photo } from "./ItemCard";
import { PageTitle, Problem, Spinner } from "./ui";

const IDEAS = [
  "What should I sell first to make $500?",
  "What’s worth more than I paid for it?",
  "Pack me for a weekend of camping",
  "What do I have doubles of?",
  "Which things should be on my insurance?",
  "Put everything in the kitchen category in the Kitchen",
];

export function AskPage() {
  const { list } = useStuff();
  const { messages, busy, problem } = useChat();
  const ai = useAi();
  const [text, setText] = useState("");
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messages.length) end.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [messages.length, busy, problem]);

  if (!list.length) {
    return <>
      <PageTitle title="Ask">Once you’ve added some things, you can ask about them here.</PageTitle>
      <button type="button" className="btn btn-main" onClick={() => openAdd()}>Add stuff</button>
    </>;
  }
  const send = (question: string) => {
    if (question.trim() && ask(question.trim())) setText("");
  };

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-15rem)] max-w-3xl flex-col md:min-h-[calc(100dvh-6rem)]">
      <PageTitle title="Ask" side={messages.length > 0 && <button type="button" className="btn btn-small" onClick={startOver}>Start over</button>}>
        {messages.length === 0 && `Ask about anything you own, or tell it what to move or tag.${ai.ready ? ` ${ai.label} reads your list to answer.` : ""}`}
      </PageTitle>
      {messages.length === 0
        ? <ul className="flex flex-wrap gap-2">{IDEAS.map((q) => <li key={q}><button type="button" onClick={() => send(q)} className="rounded-2xl border border-line bg-card px-4 py-2.5 text-left hover:border-wing">{q}</button></li>)}</ul>
        : (
          <ol className="space-y-5" aria-live="polite">
            {messages.map((m) => m.role === "user"
              ? <li key={m.id} className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-wing-soft px-4 py-2.5 whitespace-pre-wrap">{m.text}</li>
              : <li key={m.id}><Reply message={m} /></li>)}
            {busy && <li className="flex items-center gap-3 text-muted"><Spinner />Looking through your stuff</li>}
          </ol>
        )}
      {problem && <div className="mt-4 space-y-3"><Problem>{problem}</Problem><button type="button" className="btn btn-small" onClick={() => send(takeBack())}>Try again</button></div>}
      <div ref={end} className="h-24 scroll-mb-24" />
      <form onSubmit={(e) => { e.preventDefault(); send(text); }} className="sticky bottom-20 mt-auto flex items-end gap-2 rounded-2xl border border-line bg-card p-2 shadow-lg focus-within:border-wing md:bottom-6">
        <textarea rows={1} value={text} onChange={(e) => setText(e.target.value)} aria-label="Your question" placeholder="Where’s the tent?"
          className="field-sizing-content max-h-40 min-h-10 flex-1 resize-none bg-transparent px-2 py-2 text-base outline-none"
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(text); } }} />
        {busy
          ? <button type="button" aria-label="Stop" className="btn size-10 min-h-0 p-0" onClick={() => setText(takeBack())}><Square className="size-4 fill-current" /></button>
          : <button type="submit" aria-label="Ask" className="btn btn-main size-10 min-h-0 p-0" disabled={!text.trim()}><ArrowUp className="size-5" /></button>}
      </form>
    </div>
  );
}

function Reply({ message }: { message: Extract<Message, { role: "assistant" }> }) {
  const { items } = useStuff();
  const found = message.ids.flatMap((id) => items.get(id) ?? []).filter((i) => !i.deletedAt && !i.purged);
  return (
    <div className="space-y-3">
      <p className="whitespace-pre-wrap">{message.text}</p>
      {found.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {found.map((i) => (
            <li key={i.id} className="max-w-full">
              <ItemLink id={i.id} className="flex items-center gap-2.5 rounded-xl border border-line bg-card py-1 pr-3 pl-1 hover:border-wing">
                <span className="size-9 shrink-0 overflow-hidden rounded-lg"><Photo item={i} /></span>
                <span className="truncate font-semibold">{i.name}</span>
                {worth(i) !== null && <span className="text-muted"><Money n={worth(i) ?? 0} /></span>}
              </ItemLink>
            </li>
          ))}
        </ul>
      )}
      {message.changes.length > 0 && !message.dropped && <Changes message={message} />}
      {message.left > 0 && <p className="text-sm text-muted">Your list is too long to send whole, so this leaves out your {message.left} least valuable things.</p>}
    </div>
  );
}

function was(item: Item, c: Change, places: ReturnType<typeof useStuff>["places"]): string {
  if (c.field === "place") return placeName(places, item.placeId) || "no place";
  if (c.field === "category") return item.category || "no category";
  if (c.field === "condition") return conditionLabel(item.condition) || "not set";
  if (c.field === "status") return statusLabel(item.status);
  if (c.field === "quantity") return String(item.qty);
  return "";
}
const becomes = (c: Change) =>
  c.field === "condition" ? conditionLabel(c.value as Condition) : c.field === "status" ? statusLabel(c.value as Status) : c.field === "place" ? c.value.replace(/\s*[>/]\s*/g, " › ") : c.value;

function Changes({ message }: { message: Extract<Message, { role: "assistant" }> }) {
  const { items, places } = useStuff();
  const done = !!message.before;
  const n = message.changes.length;
  return (
    <div className="rounded-2xl border border-line bg-card">
      <ul className="max-h-72 divide-y divide-line overflow-y-auto px-4">
        {message.changes.map((c, i) => {
          const item = message.before?.get(c.id) ?? items.get(c.id);
          if (!item) return null;
          return (
            <li key={i} className="py-2">
              <strong className="font-semibold">{item.name}</strong>{" "}
              <span className="text-muted">{c.field === "add_tag" ? <>gets the tag <span className="text-ink">{c.value}</span></> : <>{was(item, c, places)} → <span className="text-ink">{becomes(c)}</span></>}</span>
            </li>
          );
        })}
      </ul>
      <div className="flex items-center justify-end gap-2 border-t border-line p-3">
        {done
          ? <><span className="mr-auto pl-1 text-good">Done</span><button type="button" className="btn btn-small" onClick={() => undo(message)}>Undo</button></>
          : <><button type="button" className="btn btn-quiet btn-small" onClick={() => drop(message)}>No thanks</button><button type="button" className="btn btn-main btn-small" onClick={() => apply(message)}>Make {n === 1 ? "this change" : `these ${n} changes`}</button></>}
      </div>
    </div>
  );
}
