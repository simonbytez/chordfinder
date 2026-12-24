"use client";

import { Check, Eye, EyeOff, LoaderCircle } from "lucide-react";
import { useId, useState } from "react";
import s from "./AiForm.module.css";
import { keyProblem, provider, PROVIDERS, usable, type Model, type ProviderId } from "./providers";
import { AiError, listModels } from "./run";
import { chosenAi, saveAi, useAiSettings } from "./settings";

type PerAi<T> = Partial<Record<ProviderId, T>>;

/**
 * Choose an AI, paste its key, pick a model. The key is tried before it's saved.
 * It takes on the colors of whatever it's put in: text and lines follow the text
 * color, and the button follows --ai-accent and --ai-on-accent if they're set.
 */
export function AiForm({ onDone, say, note, kept = "in this browser" }: {
  onDone?: () => void;
  /** Shows a passing message, if the app has a way to. Otherwise the form shows it. */
  say?: (text: string) => void;
  /** Where the app sends things, or anything else worth knowing before pasting a key. */
  note?: React.ReactNode;
  kept?: string;
}) {
  const settings = useAiSettings();
  const now = chosenAi(settings);
  const field = useId();
  const [picked, setPicked] = useState<ProviderId | null>(null);
  const [typed, setTyped] = useState<PerAi<string>>({});
  const [chosen, setChosen] = useState<PerAi<string>>({});
  const [found, setFound] = useState<PerAi<Model[]>>({});
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const [said, setSaid] = useState("");

  const id = picked ?? now.provider.id;
  const p = provider(id);
  const saved = settings[`key.${id}`]?.v ?? "";
  const key = (typed[id] ?? saved).trim();
  const model = chosen[id] ?? (settings[`model.${id}`]?.v || p.models[0].id);
  const others = (found[id] ?? []).filter((m) => !p.models.some((x) => x.id === m.id));
  const known = [...p.models, ...others].some((m) => m.id === model);
  const unchanged = now.ready && now.provider.id === id && key === saved && model === now.model;

  const touch = () => { setProblem(""); setSaid(""); };
  const tell = (text: string) => (say ? say(text) : setSaid(text));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    // A form inside another app's form shouldn't send that one too
    e.stopPropagation();
    touch();
    const trouble = keyProblem(id, key);
    if (trouble) return setProblem(trouble);
    setBusy(true);
    let checked = true;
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
      checked = false;
    } finally {
      setBusy(false);
    }
    saveAi({ ai: id, [`key.${id}`]: key, [`model.${id}`]: model });
    setTyped({});
    setPicked(null);
    tell(checked ? `${p.name} is connected.` : "Saved, but the key couldn’t be checked just now.");
    onDone?.();
  };

  const forget = () => {
    saveAi({ [`key.${id}`]: "" });
    setTyped((t) => ({ ...t, [id]: "" }));
    setProblem("");
    tell(`${p.company} key removed.`);
  };

  return (
    <form onSubmit={save} className={s.form}>
      <fieldset className={s.which}>
        <legend>AI</legend>
        {PROVIDERS.map((x) => (
          <label key={x.id}>
            <input type="radio" name={`${field}-ai`} checked={x.id === id} onChange={() => { setPicked(x.id); setShow(false); touch(); }} />
            {x.name}{settings[`key.${x.id}`]?.v && <Check size={14} aria-label="key saved" />}
          </label>
        ))}
      </fieldset>
      <div className={s.field}>
        <label htmlFor={`${field}-key`}>{p.company} API key</label>
        <span className={s.key}>
          <input id={`${field}-key`} type={show ? "text" : "password"} value={typed[id] ?? saved} placeholder={p.keyHint}
            autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false}
            onChange={(e) => { setTyped((t) => ({ ...t, [id]: e.target.value })); touch(); }} />
          <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide the key" : "Show the key"} title={show ? "Hide the key" : "Show the key"}>
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </span>
        <small>Make one at <a href={p.keyUrl} target="_blank" rel="noreferrer">{p.keySite}</a>. The account needs a little credit on it.</small>
      </div>
      <div className={s.field}>
        <label htmlFor={`${field}-model`}>Model</label>
        <select id={`${field}-model`} value={model} onChange={(e) => { setChosen((c) => ({ ...c, [id]: e.target.value })); touch(); }}>
          {p.models.map((m) => <option key={m.id} value={m.id}>{m.name}{m.note ? ` (${m.note})` : ""}</option>)}
          {others.length > 0 && <optgroup label="Also on your key">{others.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</optgroup>}
          {!known && <option value={model}>{model}</option>}
        </select>
      </div>
      {problem && <p className={s.problem} role="alert">{problem}</p>}
      {said && <p className={s.said} role="status"><Check size={16} />{said}</p>}
      <p className={s.note}>One key for all of boomcat, kept {kept}. {note}</p>
      <div className={s.buttons}>
        {saved && <button type="button" className={s.quiet} onClick={forget}>Remove key</button>}
        <button type="submit" className={s.main} disabled={busy}>
          {busy && <LoaderCircle size={16} className={s.spin} />}
          {busy ? "Checking the key" : unchanged ? "Check it again" : now.ready || saved ? `Use ${p.name}` : `Connect ${p.name}`}
        </button>
      </div>
    </form>
  );
}
