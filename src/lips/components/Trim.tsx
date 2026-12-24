import { ScanFace } from "lucide-react";
import { useEffect, useRef } from "react";
import type { Clip } from "../lib/clip";
import { clock } from "../lib/clock";
import type { Mode } from "../lib/types";
import s from "./Lips.module.css";

export const LENGTHS = [15, 30, 60];

export function Trim({ clip, mode, from, length, note, setFrom, setLength, setNote, onFind, onBack }: {
  clip: Clip;
  mode: Mode;
  from: number;
  length: number;
  note: string;
  setFrom: (t: number) => void;
  setLength: (n: number) => void;
  setNote: (text: string) => void;
  onFind: () => void;
  onBack: () => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const long = clip.duration > LENGTHS[0] + 1;
  const to = Math.min(clip.duration, from + length);

  // Shows the frame the part starts on
  useEffect(() => {
    if (video.current) video.current.currentTime = from;
  }, [from]);

  return (
    <main className={s.trim}>
      <div className={s.screen} style={{ aspectRatio: `${clip.width} / ${clip.height}` }}>
        <video ref={video} src={clip.url} playsInline controls
          onTimeUpdate={(e) => { if (!e.currentTarget.paused && e.currentTarget.currentTime >= to) e.currentTarget.pause(); }} />
      </div>
      <div className={s.panel}>
        {long && (
          <>
            <h2>Which part?</h2>
            <label className={s.field}>
              <span>Starts at <b>{clock(from)}</b></span>
              <input type="range" min={0} max={Math.max(0, clip.duration - 2)} step={0.1} value={from} onChange={(e) => setFrom(Number(e.target.value))} />
            </label>
            <fieldset className={s.lengths}>
              <legend>Length</legend>
              {LENGTHS.filter((n, i) => i === 0 || clip.duration > LENGTHS[i - 1]).map((n) => (
                <label key={n}><input type="radio" name="length" checked={length === n} onChange={() => setLength(n)} />{n} seconds</label>
              ))}
            </fieldset>
          </>
        )}
        <label className={s.field}>
          <span>What’s going on in it? <i>Optional</i></span>
          <textarea rows={3} maxLength={600} value={note} onChange={(e) => setNote(e.target.value)}
            placeholder={mode === "home" ? "Grandma’s 60th birthday, 1968. She’s the one in blue, and that’s Uncle Ray at the grill." : "My brother opening presents and trying to look pleased."} />
          <small>{mode === "home" ? "Names, places and the occasion help more than anything. Lots of words look the same on the lips." : "Anything it should play off."}</small>
        </label>
        <div className={s.row}>
          <button type="button" className={s.main} onClick={onFind}><ScanFace size={18} />Find who’s talking</button>
          <button type="button" className={s.plain} onClick={onBack}>Different video</button>
        </div>
      </div>
    </main>
  );
}
