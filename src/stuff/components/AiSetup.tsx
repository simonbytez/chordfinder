"use client";

import { AiForm } from "@ai/AiForm";
import { setting, useStuff } from "@stuff/lib/store";
import { useSync } from "@stuff/lib/sync";
import { toast } from "@stuff/lib/ui-state";

/** The site's AI form, with what's particular to Magpie: Drive can carry the key. */
export function AiSetup({ onDone }: { onDone?: () => void }) {
  const { settings } = useStuff();
  const sync = useSync();
  const shared = setting(settings, "syncKeys") && sync.phase === "on";
  return (
    <div className="[--ai-accent:var(--wing)] [--ai-on-accent:var(--on-wing)]">
      <AiForm onDone={onDone} say={toast}
        kept={shared ? "in this browser and in your own Google Drive, so your other devices have it too" : "in this browser"}
        note="Your photos and questions go straight from this browser to the AI’s maker, never through this site’s server." />
    </div>
  );
}
