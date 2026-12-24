import { useMemo, type RefObject } from "react";
import { colorOf } from "../lib/colors";
import { RATE } from "../lib/faces";
import { usual } from "../lib/shapes";
import { sameNames, type Line, type Person, type Sample } from "../lib/types";
import s from "./Lips.module.css";

/** Someone's lips over the whole clip, opening and closing, as one long shape. */
function ribbon(samples: Sample[], from: number, to: number): string {
  const most = usual(samples).open;
  const x = (t: number) => ((t - from) / (to - from)) * 1000;
  const tall = (o: Sample) => 1.2 + Math.min(1, o.open / most) * 15;
  const runs: Sample[][] = [];
  samples.forEach((o, i) => {
    if (i && o.t - samples[i - 1].t < 2.5 / RATE) runs[runs.length - 1].push(o);
    else runs.push([o]);
  });
  return runs.filter((r) => r.length > 1).map((r) => {
    const top = r.map((o) => `${x(o.t).toFixed(1)} ${(18 - tall(o)).toFixed(1)}`);
    const bottom = r.map((o) => `${x(o.t).toFixed(1)} ${(18 + tall(o)).toFixed(1)}`).reverse();
    return `M${top.join("L")}L${bottom.join("L")}Z`;
  }).join("");
}

export function Lanes({ people, lines, from, to, now, head, onPick }: {
  people: Person[];
  lines: Line[];
  from: number;
  to: number;
  now: number | null;
  head: RefObject<HTMLDivElement | null>;
  onPick: (line: Line) => void;
}) {
  const ribbons = useMemo(() => new Map(people.map((p) => [p.id, ribbon(p.samples, from, to)])), [people, from, to]);
  const same = sameNames(people);
  const at = (t: number) => `${((t - from) / (to - from)) * 100}%`;
  return (
    <div className={s.lanes}>
      {people.filter((p) => same.get(p.id) === p.id).map((p) => (
        <div key={p.id} className={s.lane} style={{ "--who": colorOf(p.id) } as React.CSSProperties}>
          <span>{p.name}</span>
          <div>
            <svg viewBox="0 0 1000 36" preserveAspectRatio="none" aria-hidden="true"><path d={people.filter((o) => same.get(o.id) === p.id).map((o) => ribbons.get(o.id)).join("")} /></svg>
            {lines.filter((l) => same.get(l.person) === p.id).map((l) => (
              <button key={l.id} type="button" data-now={now === l.id || undefined} aria-label={`Play ${p.name}’s line ${l.id}`}
                style={{ left: at(l.start), width: `${((l.end - l.start) / (to - from)) * 100}%` }} onClick={() => onPick(l)} />
            ))}
          </div>
        </div>
      ))}
      <div className={s.track} aria-hidden="true"><div ref={head} className={s.head} /></div>
    </div>
  );
}
