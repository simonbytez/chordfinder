// Tabletop Tutor's MongoDB. It uses the same cluster as the rest of the site
// (MONGODB_URI) but its own database, TUTOR_DB (default "tutor"):
//   games  - one per game: details, outline, table, sections, study progress,
//            and `job`, the server's build state, which never leaves the server
//   rules  - the rulebook text, and each page's text while scans are transcribed
//   art    - pictures: figures cut from the rulebook, and the rulebook's pages
//            (scans to transcribe, pages to look through) until they're used
//   chats  - the Ask conversation for each game
//   notes  - saved tips and the player's own notes
// Everything carries `owner`, the device that made it (see device.js).
import { MongoClient } from 'mongodb';

const DB_NAME = process.env.TUTOR_DB || 'tutor';

function client() {
  if (!process.env.MONGODB_URI) throw Object.assign(new Error('Tabletop Tutor needs MONGODB_URI on the server.'), { status: 503 });
  if (!global.__tutorMongo) {
    global.__tutorMongo = new MongoClient(process.env.MONGODB_URI, { maxPoolSize: 5 }).connect()
      .then(async c => {
        const d = c.db(DB_NAME);
        await Promise.all([
          d.collection('games').createIndex({ owner: 1, updatedAt: -1 }),
          d.collection('games').createIndex({ status: 1, 'job.leaseUntil': 1 }),
          d.collection('rules').createIndex({ owner: 1 }),
          d.collection('art').createIndex({ game: 1, kind: 1, order: 1 }),
          d.collection('chats').createIndex({ owner: 1 }),
          d.collection('notes').createIndex({ owner: 1, gameId: 1 }),
        ]);
        return c;
      })
      .catch(err => { global.__tutorMongo = null; throw err; });
  }
  return global.__tutorMongo;
}

export async function db() {
  return (await client()).db(DB_NAME);
}
