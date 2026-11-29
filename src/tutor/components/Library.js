// The front page: drop in a rulebook to start a tutorial, and browse the
// games you've already built.
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Dices, Upload, ClipboardPaste, Search, Trash2, Download, ShieldCheck, HardDriveDownload, ArchiveRestore, Users, Clock, LoaderCircle, Pause, TriangleAlert, Bot, KeyRound, Check } from 'lucide-react';
import * as db from '../lib/db';
import { startNew, watchLibrary, refreshLibrary } from '../lib/builder';
import { kindOf } from '../lib/extract';
import { useAi, keyProblem, saveAi } from '../lib/ai';
import AiSettings from './AiSettings';
import { Modal, toast } from './ui';
import s from '../../../styles/Tutor.module.css';

export function studyStats(game) {
  const lessons = (game.plan || []).filter(p => p.kind === 'lesson');
  const learned = lessons.filter(p => game.study?.read?.[p.key]).length;
  let right = 0, answered = 0;
  Object.entries(game.study?.quiz || {}).forEach(([, v]) => { answered++; if (v && v.right) right++; });
  return { lessons: lessons.length, learned, right, answered };
}

function GameCard({ game, onOpen, onDelete, onExport }) {
  const building = ['reading', 'planning', 'writing'].includes(game.status);
  const { lessons, learned } = studyStats(game);
  const meta = [game.players && <span key="p"><Users size={13} />{game.players}</span>, game.playTime && <span key="t"><Clock size={13} />{game.playTime}</span>].filter(Boolean);
  return <article className={s.gameCard} style={game.color ? { '--accent': game.color } : undefined}>
    <button type="button" className={s.gameCardMain} onClick={() => onOpen(game.id)}>
      <div className={s.gameArt}><span>{game.emoji || '🎲'}</span></div>
      <div className={s.gameCardBody}>
        <h3>{game.title}</h3>
        {game.tagline && <p>{game.tagline}</p>}
        {meta.length > 0 && <div className={s.gameMeta}>{meta}</div>}
        <div className={s.gameStatus}>
          {building && <>
            <div className={s.miniBar}><i style={{ width: `${Math.round((game.progress || 0) * 100)}%` }} /></div>
            <span><LoaderCircle size={13} className={s.spin} />{game.stage || 'Building'}</span>
          </>}
          {game.status === 'paused' && <span><Pause size={13} />Paused. Open it to carry on.</span>}
          {game.status === 'error' && <span className={s.bad}><TriangleAlert size={13} />Stopped with a problem</span>}
          {game.status === 'ready' && lessons > 0 && <>
            <div className={s.miniBar}><i style={{ width: `${Math.round(learned / lessons * 100)}%` }} /></div>
            <span>{learned === lessons ? 'All lessons learned' : `${learned} of ${lessons} lessons learned`}</span>
          </>}
        </div>
      </div>
    </button>
    <div className={s.gameCardTools}>
      <button type="button" className={s.iconBtn} onClick={() => onExport(game)} aria-label={`Save a copy of ${game.title}`} title="Save a copy to share"><Download size={16} /></button>
      <button type="button" className={s.iconBtn} onClick={() => onDelete(game)} aria-label={`Delete ${game.title}`} title="Delete"><Trash2 size={16} /></button>
    </div>
  </article>;
}

// In place of the upload buttons until the chosen AI has its key
function KeySetup({ ai, onChoose }) {
  const [key, setKey] = useState('');
  const [problem, setProblem] = useState('');
  const save = () => {
    const k = key.trim();
    const trouble = keyProblem(ai.id, k);
    if (trouble) return setProblem(trouble);
    saveAi(ai.id, { [ai.id]: k });
    toast('Key saved. Now drop in a rulebook.');
  };
  return <section className={s.drop} data-setup aria-labelledby="key-setup">
    <div className={s.dropIcon}><KeyRound size={26} /></div>
    <h2 id="key-setup">First, add your {ai.company} API key</h2>
    <p>{ai.label} runs on your own {ai.company} account, so it needs a key before it can read a rulebook.</p>
    <ol className={s.setupSteps}>
      <li>Go to <a href={ai.keyUrl} target="_blank" rel="noreferrer">{ai.keySite}</a> and sign in. The account needs a little credit for API use.</li>
      <li>Create a new secret key and copy it.</li>
      <li>Paste it below and save.</li>
    </ol>
    <form className={s.setupForm} onSubmit={e => { e.preventDefault(); save(); }}>
      <input type="password" value={key} placeholder={ai.keyHint} aria-label={`Your ${ai.company} API key`} autoComplete="off" spellCheck={false} autoCapitalize="off"
        onChange={e => { setKey(e.target.value); setProblem(''); }} />
      <button type="submit" className={s.btnPrimary}><Check size={17} />Save key</button>
    </form>
    {problem && <p className={s.setupProblem} role="alert">{problem}</p>}
    <p className={s.setupNote}>The key is saved in this browser. While a tutorial builds, the server keeps it locked away so the build can finish without you, then deletes it.</p>
    <p className={s.setupAlt}>Or <button type="button" onClick={onChoose}>choose a different AI</button>.</p>
  </section>;
}

export default function Library({ onOpen }) {
  const [games, setGames] = useState(null);
  const [query, setQuery] = useState('');
  const [dragging, setDragging] = useState(false);
  const [pasting, setPasting] = useState(false);
  const [paste, setPaste] = useState({ name: '', text: '' });
  const [deleting, setDeleting] = useState(null);
  const [problem, setProblem] = useState(null);
  const [choosing, setChoosing] = useState(false);
  const ai = useAi();
  const fileRef = useRef(null);
  const restoreRef = useRef(null);

  // The library from the server, kept current while games build
  useEffect(() => watchLibrary((list, err) => {
    if (list) setGames(list);
    if (err && !list) { setGames(g => g || []); setProblem(err.message); } else if (!err) setProblem(null);
  }), []);

  useEffect(() => {
    let depthCount = 0;
    const enter = e => { if (e.dataTransfer?.types?.includes('Files')) { depthCount++; setDragging(true); } };
    const leave = () => { depthCount = Math.max(0, depthCount - 1); if (!depthCount) setDragging(false); };
    const over = e => { if (e.dataTransfer?.types?.includes('Files')) e.preventDefault(); };
    const drop = e => {
      e.preventDefault(); depthCount = 0; setDragging(false);
      if (!e.dataTransfer?.files?.length) return;
      if (!ai.ready) return toast(`Add your ${ai.company} API key first.`, 'error');
      begin([...e.dataTransfer.files]);
    };
    window.addEventListener('dragenter', enter);
    window.addEventListener('dragleave', leave);
    window.addEventListener('dragover', over);
    window.addEventListener('drop', drop);
    return () => {
      window.removeEventListener('dragenter', enter);
      window.removeEventListener('dragleave', leave);
      window.removeEventListener('dragover', over);
      window.removeEventListener('drop', drop);
    };
  });

  async function begin(files) {
    const usable = files.filter(kindOf);
    if (!usable.length) return toast('That kind of file won’t work. Use a PDF, photos of the pages, or a text file.', 'error');
    if (usable.length < files.length) toast(`Skipped ${files.length - usable.length} file${files.length - usable.length === 1 ? '' : 's'} it can't read.`);
    try { onOpen(await startNew({ files: usable })); } catch (err) { toast(err.message, 'error'); }
  }

  async function beginPaste() {
    if (paste.text.trim().length < 200) return toast('Paste a bit more of the rules first.', 'error');
    setPasting(false);
    try { onOpen(await startNew({ text: paste.text, name: paste.name.trim() })); } catch (err) { toast(err.message, 'error'); }
  }

  async function exportOne(game) {
    try {
      const data = await db.exportGames([game.id]);
      db.downloadFile(`${db.slug(game.title)}.tutor.json`, new Blob([JSON.stringify(data)], { type: 'application/json' }));
    } catch (err) { toast(err.message, 'error'); }
  }

  async function backup() {
    try {
      toast('Gathering your games…');
      const data = await db.exportGames();
      db.downloadFile(`tabletop-tutor-backup-${new Date().toISOString().slice(0, 10)}.json`, new Blob([JSON.stringify(data)], { type: 'application/json' }));
      toast(`Saved ${data.games.length} game${data.games.length === 1 ? '' : 's'} to a backup file.`);
    } catch (err) { toast(err.message, 'error'); }
  }

  async function restore(file) {
    try {
      const n = await db.importGames(JSON.parse(await file.text()));
      toast(`Restored ${n} game${n === 1 ? '' : 's'}.`);
      refreshLibrary();
    } catch (err) {
      toast(err instanceof SyntaxError ? "That file isn't a Tabletop Tutor backup." : err.message, 'error');
    }
  }

  async function confirmDelete() {
    const game = deleting;
    setDeleting(null);
    try {
      await db.deleteGame(game.id);
      setGames(list => list.filter(g => g.id !== game.id));
      toast(`Deleted ${game.title}.`);
      refreshLibrary();
    } catch (err) { toast(err.message, 'error'); }
  }

  const q = query.trim().toLowerCase();
  const shown = (games || []).filter(g => !q || [g.title, g.tagline, g.pitch].some(t => t && t.toLowerCase().includes(q)));

  return <div className={s.library}>
    <header className={s.libTop}>
      <span className={s.brand}><span className={s.brandMark}><Dices size={18} /></span>Tabletop Tutor</span>
      <span className={s.libTopEnd}>
        <button type="button" className={s.btnSmall} onClick={() => setChoosing(true)} title="Choose the AI and API key" aria-label={`AI: ${ai.label}. Change it`}>
          <Bot size={16} /><span className={s.hideSmall}>{ai.label}</span>
        </button>
        <Link href="/" className={s.libBack}>boomcat</Link>
      </span>
    </header>

    {/* Until the AI has its key, setting it up comes first, in place of the upload buttons */}
    {!ai.ready && <KeySetup key={ai.id} ai={ai} onChoose={() => setChoosing(true)} />}

    <div className={s.libHero}>
      <h1>Drop in a rulebook.<br /><span>Learn the game.</span></h1>
      <p>{ai.name} reads the rules and sets up the game while you watch: a real board with the rulebook’s own art, and as many lessons as it takes to master it, played move by move. Ask it anything about the game, keep notes, and take the cheat sheet with you as a PDF.</p>
    </div>

    {ai.ready && <div className={s.drop} data-dragging={dragging || undefined}>
      <div className={s.dropIcon}><Upload size={26} /></div>
      <h2>{dragging ? 'Let go to start' : 'Drop the rules here'}</h2>
      <p>A PDF, photos of the pages, or a text file. Drop a rulebook and its player aids together to use them all.</p>
      <div className={s.dropActions}>
        <button type="button" className={s.btnPrimary} onClick={() => fileRef.current.click()}><Upload size={17} />Choose files</button>
        <button type="button" className={s.btnGhost} onClick={() => setPasting(true)}><ClipboardPaste size={17} />Paste the rules</button>
      </div>
      <input ref={fileRef} type="file" multiple hidden accept=".pdf,application/pdf,image/*,.txt,.md,text/plain"
        onChange={e => { const f = [...e.target.files]; e.target.value = ''; if (f.length) begin(f); }} />
    </div>}

    <div className={s.shelf}>
      <div className={s.shelfHead}>
        <h2>Your games {games && games.length > 0 && <span>{games.length}</span>}</h2>
        {games && games.length > 3 && <label className={s.search}>
          <Search size={16} />
          <input type="search" placeholder="Find a game" value={query} onChange={e => setQuery(e.target.value)} />
        </label>}
      </div>
      {problem && <p className={s.bad}>Couldn’t open your library: {problem}</p>}
      {games && games.length === 0 && !problem && <div className={s.empty}>
        <span>🎲</span>
        <p>Your tutorials will live here, saved to your library for next game night.</p>
      </div>}
      {games && games.length > 0 && shown.length === 0 && <p className={s.muted}>No games match “{query}”.</p>}
      <div className={s.shelfGrid}>
        {shown.map(g => <GameCard key={g.id} game={g} onOpen={onOpen} onDelete={setDeleting} onExport={exportOne} />)}
      </div>
    </div>

    <footer className={s.libFoot}>
      <span className={s.storage}>
        <ShieldCheck size={16} />
        Saved to your library on this site, which belongs to this browser. Back up to keep a copy or move it elsewhere.
      </span>
      <span className={s.libFootActions}>
        <button type="button" className={s.btnGhost} onClick={backup}><HardDriveDownload size={16} />Back up</button>
        <button type="button" className={s.btnGhost} onClick={() => restoreRef.current.click()}><ArchiveRestore size={16} />Restore</button>
        <input ref={restoreRef} type="file" hidden accept=".json,application/json"
          onChange={e => { const f = e.target.files[0]; e.target.value = ''; if (f) restore(f); }} />
      </span>
    </footer>

    {pasting && <Modal title="Paste the rules" onClose={() => setPasting(false)}
      footer={<><button type="button" className={s.btnGhost} onClick={() => setPasting(false)}>Cancel</button>
        <button type="button" className={s.btnPrimary} onClick={beginPaste}>Build the tutorial</button></>}>
      <label className={s.field}><span>Game name (optional)</span>
        <input value={paste.name} onChange={e => setPaste(p => ({ ...p, name: e.target.value }))} placeholder={`${ai.name} will find it in the rules`} />
      </label>
      <label className={s.field}><span>Rules</span>
        <textarea rows={12} value={paste.text} onChange={e => setPaste(p => ({ ...p, text: e.target.value }))} placeholder="Paste the full rules text here" />
      </label>
    </Modal>}

    {choosing && <AiSettings onClose={() => setChoosing(false)} />}

    {deleting && <Modal title={`Delete ${deleting.title}?`} onClose={() => setDeleting(null)}
      footer={<><button type="button" className={s.btnGhost} onClick={() => setDeleting(null)}>Keep it</button>
        <button type="button" className={s.btnDanger} onClick={confirmDelete}><Trash2 size={16} />Delete</button></>}>
      <p>This removes the tutorial, your notes and the chat for this game from this browser. Save a copy first if you might want it back.</p>
    </Modal>}
  </div>;
}
