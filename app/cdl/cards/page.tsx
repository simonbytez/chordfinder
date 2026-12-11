import type { Metadata } from "next";
import { DeckList } from "@cdl/components/Flashcards";
import { Page, PageHeader } from "@cdl/components/ui";
import { allDecks } from "@cdl/content/decks";

export const metadata: Metadata = { title: "Flashcards" };

export default function CardsPage() {
  const decks = allDecks().map((d) => ({ slug: d.slug, title: d.title, kicker: d.kicker, keys: d.cards.map((c) => c.key) }));
  return (
    <Page>
      <PageHeader kicker="Flashcards" title="Drill it till it sticks">
        Flip a card, say the answer out loud, then be honest. Cards you miss come back sooner. A card counts as known after you get it three times running.
      </PageHeader>
      <DeckList decks={decks} />
    </Page>
  );
}
