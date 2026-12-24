import Head from 'next/head';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Frets, Congas, Counts, Keys, Steps, Scroll, Bones, Board, Meeple, Reel, Beam, Temple, Notebook, Rig, Magpie, Lips } from '../src/home/components/Covers';
import { useSiteAi } from '../src/ai/settings';
import styles from '../styles/Home.module.css';

// Everything on the site, as cards. Add a product here to give it a card.
const PRODUCTS = [
  { href: '/lips', app: true, name: 'Read My Lips', kind: 'family', tag: 'Video', color: '#ffb3a7', Cover: Lips,
    blurb: 'Drop in a silent home movie and AI reads everyone’s lips. Or have it get every word wrong on purpose, for a bad lip reading.' },
  { href: '/guitar', name: 'Chord Finder', kind: 'music', tag: 'Music', color: '#f28c28', Cover: Frets,
    blurb: 'Find any chord or scale on the guitar neck.' },
  { href: '/salsa', name: 'Salsa Band', kind: 'music', tag: 'Music', color: '#e5484d', Cover: Congas,
    blurb: 'A salsa band to play along with. Tap instruments in and out and set the tempo.' },
  { href: '/voice', name: 'Vocal Warm-ups', kind: 'music', tag: 'Music', color: '#12a594', Cover: Keys,
    blurb: 'Tap a phrase on the piano. It plays it back, climbing a half step at a time and back down.' },
  { href: '/harp', name: 'Salsa Moves', kind: 'music', tag: 'Music', color: '#e5488a', Cover: Counts,
    blurb: 'Shuffles up a partner pattern, count by count, from the holds, turns and positions you pick.' },
  { href: '/salsa-bones', file: true, name: 'Salsa Bones', kind: 'music', tag: 'Music', color: '#3b1f33', Cover: Bones,
    blurb: 'Two skeletons, him in a suit and her in a skirt, dance salsa On1 to a live band. Call the moves; the basic and cross body lead are captured from real dancers.' },
  { href: '/drumtoolz', name: 'Drum Toolz', kind: 'music', tag: 'Music', color: '#3e63dd', Cover: Steps,
    blurb: 'Write, save, share and generate rhythm patterns to practice.' },
  { href: '/drumscroll', app: true, name: 'DrumScroll', kind: 'music', tag: 'Music', color: '#b45309', Cover: Scroll,
    blurb: 'Free DCI, WGI and jazz/funk drum transcriptions from around the web. Browse as a gallery grid or swipe vertically like Reels.' },
  { href: '/realmsend', name: "Realm's End", kind: 'games', tag: 'Game', color: '#1f3b33', Cover: Board,
    blurb: "Two-player strategy where you can't see the other side. Scout, plant listening devices and jammers, and hunt for their flag." },
  { href: '/tutor', name: 'Tabletop Tutor', kind: 'games', tag: 'Game tool', color: '#26285f', Cover: Meeple,
    blurb: "Drop in any board game's rulebook and AI sets up the game and teaches it by playing, move by move, on a real board. Ask it anything and keep notes." },
  { href: '/flashlights', app: true, name: 'LumenPulse', kind: 'gear', tag: 'Flashlights', color: '#16233b', Cover: Beam,
    blurb: 'New flashlight releases, restocks and price drops from enthusiast stores, plus a spec database to filter by emitter, tint and battery. Alerts go to your phone.' },
  { href: '/stuff', app: true, name: 'Magpie', kind: 'gear', tag: 'Home inventory', color: '#7fb3a8', Cover: Magpie,
    blurb: 'Keep track of everything you own. Snap a photo or type a list, and AI names each thing and prices it. Search it, see what it adds up to, and sync it through your Google Drive.' },
  { href: '/cdl', app: true, name: 'Rig Ready', kind: 'family', tag: 'For a friend', color: '#0f6b4a', Cover: Rig,
    blurb: 'Everything for the Class A CDL: lessons, quizzes, full practice tests, flashcards, a pre-trip trainer and an air brake check simulator.' },
  { href: '/movies', name: 'Reel', kind: 'family', tag: 'For Luke', color: '#6b1626', Cover: Reel,
    blurb: 'Luke’s own movie library. Drop in a movie and it’s ready to stream, with its poster, cast and a spot on the right shelf.' },
  { href: '/republic-of-rome', file: true, name: 'Republic of Rome', kind: 'family', tag: 'For Ammon', color: '#5b3a8c', Cover: Temple,
    blurb: 'An interactive guide to the Republic of Rome board game.' },
  { href: '/tim-keller', file: true, name: 'Sermon Notebook', kind: 'family', tag: 'For Dad', color: '#8a5a3b', Cover: Notebook,
    blurb: "Search Tim Keller's sermons, tie them to lessons and keep notes." },
];
// Products marked `file` are static pages in public/ (see the rewrites in
// next.config.js), and `app` ones live in app/ on the App Router. Both get a
// plain link, since next/link here only knows pages/.

const KINDS = [['all', 'All'], ['music', 'Music'], ['games', 'Games'], ['gear', 'Gear'], ['family', 'Family']];
const KIND_KEY = 'boomcat:kind';

export default function Home() {
  const [kind, setKind] = useState('all');
  const ai = useSiteAi();

  // Remember the filter for this tab, so coming back from a product keeps it
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(KIND_KEY);
      if (KINDS.some(([k]) => k === saved)) setKind(saved);
    } catch {}
  }, []);

  function choose(k) {
    setKind(k);
    try { sessionStorage.setItem(KIND_KEY, k); } catch {}
  }

  const shown = PRODUCTS.filter(p => kind === 'all' || p.kind === kind);

  return <div className={styles.page}>
    <Head>
      <meta name="description" content="Music tools, games, and a few things made for family." />
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800&display=swap" />
    </Head>

    <header className={styles.header}>
      <h1 className={styles.wordmark}>
        <svg className={styles.cat} viewBox="0 0 28 26" aria-hidden="true">
          <path d="M3.5 11 L5.5 2.5 L11 8 H17 L22.5 2.5 L24.5 11 Q26.5 23.5 14 24.5 Q1.5 23.5 3.5 11 Z" />
          <circle cx="10" cy="15" r="1.8" />
          <circle cx="18" cy="15" r="1.8" />
        </svg>
        boomcat
      </h1>
      <p className={styles.tagline}>Music tools, games, and a few things made for family.</p>
      <Link href="/ai" className={styles.ai} data-on={ai.ready || undefined}>
        <span className={styles.aiDot} />
        {ai.ready ? <>Your AI: <strong>{ai.label}</strong></> : 'Connect your AI'}
      </Link>
    </header>

    <div className={styles.filters} role="group" aria-label="Show">
      {KINDS.map(([k, label]) => <button key={k} type="button" className={styles.chip} aria-pressed={kind === k} onClick={() => choose(k)}>
        {label}
        <span className={styles.count}>{k === 'all' ? PRODUCTS.length : PRODUCTS.filter(p => p.kind === k).length}</span>
      </button>)}
    </div>

    <ul className={styles.grid}>
      {shown.map(({ href, file, app, name, tag, color, Cover, blurb }, i) => {
        const inside = <>
          <div className={styles.cover} style={{ background: color }}><Cover /></div>
          <div className={styles.body}>
            <h2 className={styles.name}>{name}</h2>
            <p className={styles.blurb}>{blurb}</p>
            <div className={styles.foot}>
              <span className={styles.tag}>{tag}</span>
              <svg className={styles.arrow} viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" /></svg>
            </div>
          </div>
        </>;
        // Keyed on the filter too, so the cards deal in again when it changes
        return <li key={kind + href} className={styles.item} style={{ animationDelay: `${i * 40}ms` }}>
          {file || app
            ? <a className={styles.card} href={href}>{inside}</a>
            : <Link className={styles.card} href={href}>{inside}</Link>}
        </li>;
      })}
    </ul>
  </div>;
}
