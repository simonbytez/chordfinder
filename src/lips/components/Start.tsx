import { Clapperboard, LoaderCircle, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { AiForm } from "@ai/AiForm";
import type { Mode } from "../lib/types";
import { WHERE } from "./AiDialog";
import { Mouth } from "./Mouth";
import s from "./Lips.module.css";

const MODES: { id: Mode; name: string; about: string }[] = [
  { id: "home", name: "Home movies", about: "Find out what everyone was probably saying before cameras had sound." },
  { id: "bad", name: "Bad lip reading", about: "Put words in their mouths that fit perfectly and make no sense." },
];

export function Start({ mode, setMode, ready, maker, busy, onFile, last, onLast }: {
  mode: Mode;
  setMode: (m: Mode) => void;
  /** Null until the page knows whether an AI is connected. */
  ready: boolean | null;
  maker: string;
  busy: boolean;
  onFile: (file: File) => void;
  /** The video that was open before coming back here, if there was one. */
  last: string | null;
  onLast: () => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  return (
    <main className={s.start}>
      <div className={s.hero}>
        <Mouth className={s.mouth} />
        <h1>Read My Lips</h1>
      </div>

      <fieldset className={s.modes}>
        <legend className={s.hidden}>What to do with the video</legend>
        {MODES.map((m) => (
          <label key={m.id} className={s.mode}>
            <input type="radio" name="mode" checked={mode === m.id} onChange={() => setMode(m.id)} />
            <strong>{m.name}</strong>
            <span>{m.about}</span>
          </label>
        ))}
      </fieldset>

      {ready === false && (
        <section className={s.connect} aria-labelledby="lips-connect">
          <h2 id="lips-connect">First, connect your AI</h2>
          <p>Reading lips takes an AI that can see, on your own API key. GPT-6.3 Astra is the one to pick, since it can watch the video and look closer where it needs to. The others work from still frames.</p>
          <AiForm note={WHERE} />
        </section>
      )}

      {ready && (
        <div className={s.drop} data-over={over || undefined}
          onDragOver={(e) => { e.preventDefault(); setOver(true); }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setOver(false);
            const file = e.dataTransfer.files[0];
            if (file && !busy) onFile(file);
          }}>
          <Clapperboard size={40} strokeWidth={1.6} />
          <button type="button" className={s.main} disabled={busy} onClick={() => input.current?.click()}>
            {busy ? <><LoaderCircle size={18} className={s.spin} />Opening it</> : <><Upload size={18} />Choose a video</>}
          </button>
          <span>or drop one here</span>
          {last && !busy && <button type="button" className={s.plain} onClick={onLast}>Go back to {last}</button>}
          <input ref={input} type="file" accept="video/*" hidden aria-label="Video" onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) onFile(file);
          }} />
        </div>
      )}

      <div className={s.fine}>
        <p>The video itself never leaves this device. Still frames of the people talking go to {maker}, on your key.</p>
        <p>Lip reading is mostly guesswork, even for experts. Don’t take what it says as proof that anyone said it.</p>
      </div>
    </main>
  );
}
