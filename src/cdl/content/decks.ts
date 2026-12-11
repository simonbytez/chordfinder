// Flashcard decks: the key numbers, then one per module.
import type { Deck } from "@cdl/components/Flashcards";
import { MODULES, exitNumber } from "./index";
import { KEY_NUMBERS } from "./keyNumbers";

export function allDecks(): Deck[] {
  return [
    {
      slug: "key-numbers",
      title: "Key Numbers",
      kicker: `${KEY_NUMBERS.length} must-know figures`,
      cards: KEY_NUMBERS.map((k) => ({ key: `key:${k.label}`, front: k.label, back: k.value, detail: k.detail, big: true })),
    },
    ...MODULES.filter((m) => m.cards.length).map((m) => ({
      slug: m.slug,
      title: m.title,
      kicker: `Exit ${exitNumber(m)}`,
      cards: m.cards.map((c) => ({ key: `${m.slug}:${c.front}`, front: c.front, back: c.back })),
    })),
  ];
}

export function getDeck(slug: string): Deck | undefined {
  return allDecks().find((d) => d.slug === slug);
}
