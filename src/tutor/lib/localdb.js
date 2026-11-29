// The library as it used to be kept, in this browser's IndexedDB. It's only
// read now, once, to move those games to the server (see db.moveOldLibrary).
const DB_NAME = 'tabletop-tutor';

function open() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') return resolve(null);
    const req = indexedDB.open(DB_NAME, 2);
    // A browser that never had the old library gets the same empty stores, so reading is uniform
    req.onupgradeneeded = e => {
      const db = req.result;
      if (e.oldVersion < 1) {
        db.createObjectStore('games', { keyPath: 'id' });
        db.createObjectStore('rules', { keyPath: 'id' });
        db.createObjectStore('chats', { keyPath: 'id' });
        db.createObjectStore('notes', { keyPath: 'id' }).createIndex('gameId', 'gameId');
      }
      if (e.oldVersion < 2) db.createObjectStore('art', { keyPath: 'id' });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
    req.onblocked = () => resolve(null);
  });
}

function done(req) {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

// Every game kept here, in the backup file's shape: { games: [{ game, rules, chat, notes, art }] }
export async function readOldLibrary() {
  const db = await open();
  if (!db) return { games: [] };
  const store = name => db.transaction(name).objectStore(name);
  try {
    const games = await done(store('games').getAll());
    const out = [];
    for (const game of games) {
      out.push({
        game,
        rules: (await done(store('rules').get(game.id)))?.text || '',
        chat: (await done(store('chats').get(game.id)))?.messages || [],
        notes: await done(store('notes').index('gameId').getAll(game.id)),
        art: (await done(store('art').get(game.id)))?.figures || [],
      });
    }
    return { games: out };
  } finally {
    db.close();
  }
}
