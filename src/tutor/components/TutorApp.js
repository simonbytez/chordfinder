// Tabletop Tutor: the library at /tutor, one game at /tutor?g=<id>, and a lesson
// being played at /tutor?g=<id>&l=<lesson>.
import { useEffect } from 'react';
import { useRouter } from 'next/router';
import Library from './Library';
import GameView from './GameView';
import { Toaster, toast } from './ui';
import { moveOldLibrary } from '../lib/db';
import { refreshLibrary } from '../lib/builder';
import s from '../../../styles/Tutor.module.css';

export default function TutorApp() {
  const router = useRouter();
  const gameId = typeof router.query.g === 'string' ? router.query.g : null;
  const lessonKey = typeof router.query.l === 'string' ? router.query.l : null;

  // Games kept in this browser before the library moved to the server come along, once
  useEffect(() => {
    moveOldLibrary()
      .then(n => { if (n) { toast(`Moved ${n} game${n === 1 ? '' : 's'} from this browser to your library.`); refreshLibrary(); } })
      .catch(err => toast(`Couldn’t move your saved games yet: ${err.message}`, 'error'));
  }, []);
  useEffect(() => { if (!gameId) document.title = 'Tabletop Tutor'; }, [gameId]);

  const open = id => router.push(id ? `/tutor?g=${encodeURIComponent(id)}` : '/tutor', undefined, { shallow: true });
  const play = key => router.push(`/tutor?g=${encodeURIComponent(gameId)}${key ? `&l=${encodeURIComponent(key)}` : ''}`, undefined, { shallow: true });

  return <div className={s.app}>
    {router.isReady && (gameId
      ? <GameView key={gameId} id={gameId} playing={lessonKey} onPlay={play} onBack={() => open(null)} />
      : <Library onOpen={open} />)}
    <Toaster />
  </div>;
}
