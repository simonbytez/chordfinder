import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import { AiForm } from "@ai/AiForm";
import s from "./Lips.module.css";

export const WHERE = "From here it goes straight to the AI’s maker and nowhere else.";

/** Changing the AI without losing your place. `why` is what went wrong, if that's what opened it. */
export function AiDialog({ why, onClose }: { why: string; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = box.current;
    if (el && !el.open) el.showModal();
  }, []);
  return (
    <dialog ref={box} className={s.dialog} onClose={onClose} aria-labelledby="lips-ai-title"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={s.dialogBody}>
        <div className={s.dialogHead}>
          <h2 id="lips-ai-title">Your AI</h2>
          <button type="button" className={s.icon} onClick={onClose} aria-label="Close"><X size={20} /></button>
        </div>
        {why && <p className={s.problem} role="alert">{why}</p>}
        <AiForm onDone={onClose} note={WHERE} />
      </div>
    </dialog>
  );
}
