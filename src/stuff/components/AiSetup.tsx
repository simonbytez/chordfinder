"use client";

import { Check, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { keyProblem, provider, PROVIDERS, usable, type Model } from "@stuff/lib/ai/providers";
import { AiError, listModels } from "@stuff/lib/ai/run";
import { changeSettings, setting, useStuff } from "@stuff/lib/store";
import { useSync } from "@stuff/lib/sync";
import type { ProviderId } from "@stuff/lib/types";
import { toast } from "@stuff/lib/ui-state";
import { Field, IconButton, Problem, Segments, Spinner } from "./ui";

/** Choose an AI, paste its key, pick a model. The key is tried before it's saved. */
export function AiSetup({ onDone }: { onDone?: () => void }) {
  const { settings } = useStuff();
  const sync = useSync();
  const [id, setId] = useState<ProviderId>(() => setting(settings, "ai"));
  const [typed, setTyped] = useState<Partial<Record<ProviderId, string>>>({});
  const [chosen, setChosen] = useState<Partial<Record<ProviderId, string>>>({});
  const [found, setFound] = useState<Partial<Record<ProviderId, Model[]>>>({});
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  const p = provider(id);
  const saved = setting(settings, `key.${id}`);
  const key = (typed[id] ?? saved).trim();
  const model = chosen[id] ?? (setting(settings, `model.${id}`) || p.models[0].id);
  const others = (found[id] ?? []).filter((m) => !p.models.some((x) => x.id === m.id));
  const known = [...p.models, ...others].some((m) => m.id === model);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const trouble = keyProblem(id, key);
    if (trouble) return setProblem(trouble);
    setBusy(true);
    setProblem("");
    try {
      const all = await listModels(id, key);
      setFound((f) => ({ ...f, [id]: all.filter((m) => usable(id, m.id)) }));
      if (all.length && !all.some((m) => m.id === model)) {
        setProblem(`That key works, but it can’t use ${p.models.find((m) => m.id === model)?.name ?? model}. Pick another model.`);
        return;
      }
    } catch (err) {
      // Only a key that's turned down stops the save; being offline shouldn't
      if (err instanceof AiError && err.kind === "key") {
        setProblem(err.message);
        return;
      }
      toast("Saved, but the key couldn’t be checked just now");
    } finally {
      setBusy(false);
    }
    await changeSettings({ ai: id, [`key.${id}`]: key, [`model.${id}`]: model });
    setTyped({});
    toast(`${p.name} is ready`);
    onDone?.();
  };

  const forget = () => {
    void changeSettings({ [`key.${id}`]: "" });
    setTyped((t) => ({ ...t, [id]: "" }));
    toast(`${p.company} key removed`);
  };

  const shared = setting(settings, "syncKeys") && sync.phase === "on";
  return (
    <form onSubmit={save} className="space-y-4">
      <Segments label="AI" value={id} onChange={(v) => { setId(v); setProblem(""); setShow(false); }} className="flex w-full"
        options={PROVIDERS.map((x) => [x.id, <span key={x.id} className="inline-flex items-center gap-1.5">{x.name}{setting(settings, `key.${x.id}`) && <Check className="size-3.5 text-good" aria-label="key saved" />}</span>] as const)} />
      <Field label={`${p.company} API key`} hint={<>Make one at <a href={p.keyUrl} target="_blank" rel="noreferrer" className="font-semibold text-wing underline underline-offset-2">{p.keySite}</a>.</>}>
        <span className="flex gap-1">
          <input className="field font-mono" type={show ? "text" : "password"} value={typed[id] ?? saved} placeholder={p.keyHint}
            autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false}
            onChange={(e) => { setTyped((t) => ({ ...t, [id]: e.target.value })); setProblem(""); }} />
          <IconButton label={show ? "Hide the key" : "Show the key"} onClick={() => setShow(!show)}>{show ? <EyeOff className="size-5" /> : <Eye className="size-5" />}</IconButton>
        </span>
      </Field>
      <Field label="Model">
        <select className="field" value={model} onChange={(e) => { setChosen((c) => ({ ...c, [id]: e.target.value })); setProblem(""); }}>
          {p.models.map((m) => <option key={m.id} value={m.id}>{m.name}{m.note ? ` (${m.note})` : ""}</option>)}
          {others.length > 0 && <optgroup label="Also on your key">{others.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</optgroup>}
          {!known && <option value={model}>{model}</option>}
        </select>
      </Field>
      {problem && <Problem>{problem}</Problem>}
      <p className="text-sm text-muted">
        Your photos and questions go straight from this browser to {p.company}, and never through this site’s server.
        {" "}The key is kept {shared ? "in your own Google Drive, in a folder only Magpie can open, so your other devices have it too" : "in this browser"}.
      </p>
      <div className="flex flex-wrap justify-end gap-2">
        {saved && <button type="button" className="btn btn-quiet" onClick={forget}>Remove key</button>}
        <button type="submit" className="btn btn-main" disabled={busy}>{busy && <Spinner />}{busy ? "Checking the key" : `Use ${p.name}`}</button>
      </div>
    </form>
  );
}
