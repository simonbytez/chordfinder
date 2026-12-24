// "Your AI": connect a model and API key once, for every app on the site.
import Head from 'next/head';
import Link from 'next/link';
import { AiForm } from '../src/ai/AiForm';
import styles from '../styles/Ai.module.css';

// Every app that uses it. Add a new one here when it starts calling src/ai.
const USES = [
  { href: '/lips', app: true, name: 'Read My Lips', what: 'reads what people in a video are saying, or makes up something funnier', direct: true },
  { href: '/stuff', app: true, name: 'Magpie', what: 'names and prices your things from a photo or a list', direct: true },
  { href: '/tutor', name: 'Tabletop Tutor', what: 'turns a rulebook into lessons and answers questions about it' },
  { href: '/movies', name: 'Reel', what: 'works out which movie a file is and shelves it' },
  { href: '/flashlights/admin', app: true, name: 'LumenPulse', what: 'reads the specs of new flashlights when you start a sync yourself' },
];

export default function Ai() {
  return <div className={styles.page}>
    <Head>
      <title>Your AI - Boomcat</title>
      <meta name="description" content="Connect your AI once and every boomcat app uses it." />
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800&display=swap" />
    </Head>
    <main className={styles.main}>
      <Link href="/" className={styles.back}>← boomcat</Link>
      <h1>Your AI</h1>
      <p className={styles.lead}>Pick a model and paste its API key. Every app here uses it from then on.</p>
      <div className={styles.card}><AiForm /></div>

      <h2>What it does</h2>
      <ul className={styles.uses}>
        {USES.map(({ href, app, name, what }) => <li key={href}>
          {app ? <a href={href}>{name}</a> : <Link href={href}>{name}</Link>} {what}.
        </li>)}
      </ul>

      <h2>Where your key goes</h2>
      <p>It’s saved in this browser. {USES.filter(u => u.direct).map(u => u.name).join(' and ')} send it straight to the AI’s maker and nowhere else.</p>
      <p>{USES.filter(u => !u.direct).map(u => u.name).join(', ').replace(/, ([^,]*)$/, ' and $1')} do their AI work on boomcat’s server, so the key passes through it with each request. The server doesn’t keep it, with one exception: while a tutorial builds, Tabletop Tutor holds it encrypted so the build can finish without you, then deletes it.</p>
      <p>If you sync Magpie with Google Drive, a copy goes in your own Drive so your other devices have it too. You can turn that off in Magpie’s settings.</p>
    </main>
  </div>;
}
