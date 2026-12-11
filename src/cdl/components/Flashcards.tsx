"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Check, RotateCcw, Shuffle, Undo2 } from "lucide-react";
import { rateCard, useHydrated, useProgress, type Progress } from "@cdl/lib/progress";
import { shuffle } from "@cdl/lib/quiz";
import { Rich } from "./Rich";
import { TruckGlyph } from "./TruckGlyph";
import { Bar, btn } from "./ui";

export type FlashCard = { key: string; front: string; back: string; detail?: string; big?: boolean };
export type Deck = { slug: string; title: string; kicker: string; cards: FlashCard[] };

const KNOWN = 3;

/** Deck tiles with how many cards are known. */
export function DeckList({ decks }: { decks: { slug: string; title: string; kicker: string; keys: string[] }[] }) {
  const p = useProgress();
  const hydrated = useHydrated();
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {decks.map((d, i) => {
        const known = hydrated ? d.keys.filter((k) => (p.cards[k] ?? 0) >= KNOWN).length : 0;
        return (
          <Link
            key={d.slug}
            href={`/cdl/cards/${d.slug}`}
            className={`group relative rounded-2xl border p-5 transition hover:-translate-y-0.5 hover:shadow-sm ${i === 0 ? "border-amber bg-amber-soft sm:col-span-2 lg:col-span-1" : "border-line bg-card hover:border-sign/40"}`}
          >
            <span className="absolute top-3 right-3 h-full max-h-14 w-10 rounded-md border border-line bg-card shadow-sm rotate-6" aria-hidden />
            <span className="absolute top-3 right-4 h-full max-h-14 w-10 rounded-md border border-line bg-card shadow-sm -rotate-3" aria-hidden />
            <div className="relative pr-14">
              <div className="text-xs font-extrabold uppercase tracking-widest text-muted">{d.kicker}</div>
              <h3 className="mt-1 text-lg font-extrabold leading-tight group-hover:text-sign">{d.title}</h3>
              <p className="mt-2 text-sm font-bold text-muted">
                {known} of {d.keys.length} known
              </p>
              <Bar pct={d.keys.length ? known / d.keys.length : 0} className="mt-2" color={known === d.keys.length && known > 0 ? "var(--good)" : "var(--sign)"} />
            </div>
          </Link>
        );
      })}
    </div>
  );
}

export function FlashcardDeck({ deck }: { deck: Deck }) {
  const p = useProgress();
  const hydrated = useHydrated();
  if (!hydrated) return <div className="mx-auto h-96 max-w-2xl" />;
  return <Session key="loaded" deck={deck} boxes={p.cards} />;
}

function initialQueue(deck: Deck, boxes: Progress["cards"]) {
  // Least-known cards first; known cards still come round, at the end.
  return [...deck.cards].sort((a, b) => (boxes[a.key] ?? 0) - (boxes[b.key] ?? 0)).map((c) => c.key);
}

function Session({ deck, boxes }: { deck: Deck; boxes: Progress["cards"] }) {
  const p = useProgress();
  const [queue, setQueue] = useState<string[]>(() => initialQueue(deck, boxes));
  const [flipped, setFlipped] = useState(false);
  const [history, setHistory] = useState<string[][]>([]);
  const [stats, setStats] = useState({ got: 0, again: 0 });
  const byKey = new Map(deck.cards.map((c) => [c.key, c]));
  const card = queue.length ? byKey.get(queue[0]) : undefined;

  const rate = useCallback(
    (gotIt: boolean) => {
      if (!card || !flipped) return;
      rateCard(card.key, gotIt);
      setHistory((h) => [...h, queue]);
      setStats((s) => (gotIt ? { ...s, got: s.got + 1 } : { ...s, again: s.again + 1 }));
      const rest = queue.slice(1);
      // A missed card comes back a few cards later in this session.
      setQueue(gotIt ? rest : [...rest.slice(0, 3), queue[0], ...rest.slice(3)]);
      setFlipped(false);
    },
    [card, flipped, queue],
  );

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === "1" || e.key === "ArrowLeft") rate(false);
      else if (e.key === "2" || e.key === "ArrowRight") rate(true);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [rate]);

  const known = deck.cards.filter((c) => (p.cards[c.key] ?? 0) >= KNOWN).length;

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 sm:py-10">
      <Link href="/cdl/cards" className="mb-4 inline-flex items-center gap-1 text-sm font-bold text-muted hover:text-sign">
        <ArrowLeft className="h-4 w-4" /> All decks
      </Link>
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-sign">{deck.kicker}</p>
          <h1 className="mt-1 text-2xl font-extrabold leading-tight sm:text-3xl">{deck.title}</h1>
        </div>
        <div className="shrink-0 text-right text-sm font-bold text-muted">
          <div>{queue.length} left</div>
          <div>
            {known}/{deck.cards.length} known
          </div>
        </div>
      </div>

      {card ? (
        <>
          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            className="flip mt-6 block w-full text-left"
            aria-label={flipped ? "Show the front" : "Show the answer"}
          >
            <div className="flip-inner relative min-h-[18rem] sm:min-h-[20rem]" data-flipped={flipped}>
              <div className="flip-face absolute inset-0 flex flex-col rounded-3xl border-2 border-line bg-card p-6 shadow-sm sm:p-8">
                <span className="text-xs font-extrabold uppercase tracking-widest text-muted">Question</span>
                <span className="my-auto py-4 text-center text-[1.4rem] font-extrabold leading-snug sm:text-[1.6rem]">
                  <Rich text={card.front} />
                </span>
                <span className="text-center text-sm font-bold text-muted">Tap to flip</span>
              </div>
              <div className="flip-face flip-back absolute inset-0 flex flex-col rounded-3xl border-2 border-sign bg-sign p-6 text-white shadow-sm sm:p-8">
                <span className="text-xs font-extrabold uppercase tracking-widest text-white/70">Answer</span>
                <span className="my-auto py-4 text-center">
                  <span className={`block font-extrabold leading-snug ${card.big ? "font-mono text-[2.2rem] sm:text-[2.6rem]" : "text-[1.3rem] sm:text-[1.5rem]"}`}>
                    <Rich text={card.back} />
                  </span>
                  {card.detail && (
                    <span className="mt-3 block text-[1rem] leading-relaxed text-white/85">
                      <Rich text={card.detail} />
                    </span>
                  )}
                </span>
                <span className="text-center text-sm font-bold text-white/70">Did you know it?</span>
              </div>
            </div>
          </button>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <button type="button" onClick={() => rate(false)} disabled={!flipped} className={`${btn.ghost} border-bad/40 text-bad`}>
              <RotateCcw className="h-5 w-5" /> Again
            </button>
            <button type="button" onClick={() => rate(true)} disabled={!flipped} className={btn.primary}>
              <Check className="h-5 w-5" /> Got it
            </button>
          </div>
          <div className="mt-4 flex items-center justify-between text-sm font-bold text-muted">
            <button
              type="button"
              onClick={() => {
                const prev = history.at(-1);
                if (!prev) return;
                setHistory((h) => h.slice(0, -1));
                setQueue(prev);
                setFlipped(false);
              }}
              disabled={!history.length}
              className="inline-flex items-center gap-1 hover:text-ink disabled:opacity-30"
            >
              <Undo2 className="h-4 w-4" /> Undo
            </button>
            <span className="hidden sm:inline">Space flips · 1 again · 2 got it</span>
            <button
              type="button"
              onClick={() => {
                setQueue((q) => [q[0], ...shuffle(q.slice(1))]);
              }}
              className="inline-flex items-center gap-1 hover:text-ink"
            >
              <Shuffle className="h-4 w-4" /> Shuffle
            </button>
          </div>
        </>
      ) : (
        <div className="animate-pop mt-8 rounded-3xl border border-line bg-card px-6 py-10 text-center">
          <TruckGlyph className="mx-auto h-12 w-20 text-amber" />
          <h2 className="mt-3 text-2xl font-extrabold">Deck done</h2>
          <p className="mt-1 text-muted">
            {stats.got} got it · {stats.again} again. Cards you missed get shown first next time.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setQueue(initialQueue(deck, p.cards));
                setStats({ got: 0, again: 0 });
                setHistory([]);
              }}
              className={btn.primary}
            >
              <RotateCcw className="h-5 w-5" /> Go again
            </button>
            <Link href="/cdl/cards" className={btn.ghost}>
              Other decks
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
