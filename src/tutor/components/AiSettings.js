// Choose the AI that builds the tutorials and answers questions, and paste in
// an API key for the ones that run on your own account.
import { useState } from 'react';
import { Eye, EyeOff, Check } from 'lucide-react';
import { AIS, currentAi, keyFor, keyProblem, saveAi } from '../lib/ai';
import { Modal } from './ui';
import s from '../../../styles/Tutor.module.css';

// What the key field shows for Jared's Claude, whose key stays on the server
const HIDDEN_KEY = '*'.repeat(32);

// note: why it opened, if something needs fixing. onSaved: what to carry on with afterwards.
export default function AiSettings({ note, onClose, onSaved }) {
  const [ai, setAi] = useState(currentAi);
  const [keys, setKeys] = useState(() => ({ claude: keyFor('claude'), openai: keyFor('openai') }));
  const [show, setShow] = useState(false);
  const [problem, setProblem] = useState('');
  const info = AIS[ai];
  const own = ai !== 'jared';

  const pick = id => { setAi(id); setShow(false); setProblem(''); };
  const save = () => {
    const trouble = keyProblem(ai, own ? keys[ai].trim() : '');
    if (trouble) return setProblem(trouble);
    saveAi(ai, keys);
    onClose();
    if (onSaved) onSaved();
  };

  return <Modal title="Choose the AI" onClose={onClose}
    footer={<><button type="button" className={s.btnGhost} onClick={onClose}>Cancel</button>
      <button type="button" className={s.btnPrimary} onClick={save}><Check size={17} />Save</button></>}>
    {note && <p className={s.aiNote}>{note}</p>}
    <fieldset className={s.aiChoices}>
      <legend>Model</legend>
      {Object.entries(AIS).map(([id, a]) => <label key={id} className={s.aiChoice} data-on={ai === id || undefined}>
        <input type="radio" name="tutor-ai" value={id} checked={ai === id} onChange={() => pick(id)} />
        <strong>{a.label}</strong>
        <small>{a.about}</small>
      </label>)}
    </fieldset>

    <div className={s.field}>
      <label htmlFor="tutor-ai-key">API key</label>
      {own
        ? <div className={s.keyBox}>
          <input id="tutor-ai-key" type={show ? 'text' : 'password'} value={keys[ai]} placeholder={info.keyHint}
            autoComplete="off" spellCheck={false} autoCapitalize="off" autoCorrect="off"
            onChange={e => { const v = e.target.value; setKeys(k => ({ ...k, [ai]: v })); setProblem(''); }}
            onKeyDown={e => { if (e.key === 'Enter') save(); }} />
          <button type="button" className={s.iconBtn} onClick={() => setShow(v => !v)} aria-label={show ? 'Hide the key' : 'Show the key'} title={show ? 'Hide' : 'Show'}>
            {show ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        </div>
        : <input id="tutor-ai-key" type="text" value={HIDDEN_KEY} readOnly aria-describedby="tutor-ai-key-help" className={s.keyHidden} />}
    </div>
    {problem && <p className={s.aiProblem} role="alert">{problem}</p>}
    <p id="tutor-ai-key-help" className={s.aiHelp}>
      {own
        ? <>Saved in this browser, and used on your {info.company} account. While a tutorial builds, the server keeps it locked away so the build can finish with your phone asleep, then deletes it. Get a key at <a href={info.keyUrl} target="_blank" rel="noreferrer">{info.keySite}</a>.</>
        : <>Jared’s key stays on the server, so there’s nothing to paste.</>}
    </p>
  </Modal>;
}
