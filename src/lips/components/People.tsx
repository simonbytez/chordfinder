/* eslint-disable @next/next/no-img-element -- the faces are data URLs cut from the video */
import { MessageSquareQuote } from "lucide-react";
import { colorOf } from "../lib/colors";
import { hardToSee } from "../lib/read";
import { sameNames, type Line, type Mode, type Person } from "../lib/types";
import s from "./Lips.module.css";

export function People({ people, lines, quiet, mode, model, onChange, onRead, onBack }: {
  people: Person[];
  lines: Line[];
  /** How many more faces there were that didn't seem to say anything. */
  quiet: number;
  mode: Mode;
  model: string;
  onChange: (id: number, change: Partial<Person>) => void;
  onRead: () => void;
  onBack: () => void;
}) {
  const on = new Set(people.filter((p) => p.on).map((p) => p.id));
  const count = lines.filter((l) => on.has(l.person)).length;
  const same = sameNames(people);
  const different = new Set(same.values()).size;
  const names = people.filter((p) => same.get(p.id) === p.id && !/^Person \d+$/.test(p.name) && p.name.trim()).map((p) => p.name.trim());
  return (
    <main className={s.people}>
      <h2>{different === 1 ? "Someone’s talking" : `${different} people are talking`}</h2>
      <p>Name them if you can. {mode === "home" ? "It helps with the reading, and the captions say who’s who." : "The captions say who’s who."}{people.length > 1 && " If it’s the same person twice, give both the same name and they’ll count as one."}</p>
      <datalist id="lips-names">{names.map((n) => <option key={n} value={n} />)}</datalist>
      <ul className={s.cast}>
        {people.map((p) => {
          const theirs = lines.filter((l) => l.person === p.id);
          const seconds = Math.round(theirs.reduce((sum, l) => sum + l.end - l.start, 0));
          return (
            <li key={p.id} data-off={!p.on || undefined} style={{ "--who": colorOf(same.get(p.id)!) } as React.CSSProperties}>
              <img src={p.face} alt="" />
              <input type="text" value={p.name} maxLength={30} aria-label="Name" list="lips-names" autoComplete="off" onFocus={(e) => e.target.select()} onChange={(e) => onChange(p.id, { name: e.target.value })} />
              <span>{theirs.length === 1 ? "1 line" : `${theirs.length} lines`}, {seconds < 1 ? "under a second" : seconds === 1 ? "1 second" : `${seconds} seconds`}</span>
              {hardToSee(p) && <em>{p.mouthPx < 26 ? "Their mouth is tiny here" : "They’re mostly side-on"}, so expect wild guesses.</em>}
              <label><input type="checkbox" checked={p.on} onChange={(e) => onChange(p.id, { on: e.target.checked })} />Read their lips</label>
            </li>
          );
        })}
      </ul>
      {quiet > 0 && <p>{quiet === 1 ? "One more face didn’t" : `${quiet} more faces didn’t`} seem to say anything.</p>}
      <div className={s.row}>
        <button type="button" className={s.main} disabled={!count} onClick={onRead}>
          <MessageSquareQuote size={18} />{mode === "home" ? "Read" : "Make up"} {count === 1 ? "1 line" : `${count} lines`}
        </button>
        <button type="button" className={s.plain} onClick={onBack}>Different part</button>
      </div>
      <p className={s.small}>Uses {model}, on your key.</p>
    </main>
  );
}
