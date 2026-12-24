// Choose the AI that builds the tutorials and answers questions: the visitor's
// own, connected here for all of boomcat, or Jared's Claude on the site's key.
import { useState } from 'react';
import { Check } from 'lucide-react';
import { AiForm } from '../../ai/AiForm';
import { usingJared, setUsingJared } from '../lib/ai';
import { Modal } from './ui';
import s from '../../../styles/Tutor.module.css';

export const KEY_NOTE = 'While a tutorial builds, the server keeps the key locked away so the build can finish with your phone asleep, then deletes it.';

const CHOICES = [
  [false, 'Your AI', 'ChatGPT, Claude or Gemini on your own API key.'],
  [true, 'Jared’s Claude', 'Runs on the site’s own key. Nothing to set up.'],
];

// note: why it opened, if something needs fixing. onSaved: what to carry on with afterwards.
export default function AiSettings({ note, onClose, onSaved }) {
  const [jared, setJared] = useState(usingJared);
  const done = () => {
    setUsingJared(jared);
    onClose();
    if (onSaved) onSaved();
  };

  return <Modal title="Choose the AI" onClose={onClose}
    footer={jared && <><button type="button" className={s.btnGhost} onClick={onClose}>Cancel</button>
      <button type="button" className={s.btnPrimary} onClick={done}><Check size={17} />Use Jared’s Claude</button></>}>
    {note && <p className={s.aiNote}>{note}</p>}
    <fieldset className={s.aiChoices}>
      <legend>Whose AI</legend>
      {CHOICES.map(([value, label, about]) => <label key={label} className={s.aiChoice} data-on={jared === value || undefined}>
        <input type="radio" name="tutor-ai" checked={jared === value} onChange={() => setJared(value)} />
        <strong>{label}</strong>
        <small>{about}</small>
      </label>)}
    </fieldset>
    {jared
      ? <p className={s.aiHelp}>Jared’s key stays on the server, so there’s nothing to paste.</p>
      : <div className={s.aiForm}><AiForm onDone={done} note={KEY_NOTE} /></div>}
  </Modal>;
}
