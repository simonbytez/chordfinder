# Magpie

A home inventory at [/stuff](https://boomcat.me/stuff). Add things by photo, by typing a list, or by hand. AI names them and prices them, and Google Drive keeps every device the same.

## Setting up Google Drive

Until this is done, Magpie works in one browser at a time and says so in Settings.

1. In the [Google Cloud console](https://console.cloud.google.com/), make a project.
2. Under **APIs & Services > Library**, enable the **Google Drive API**.
3. Set up the **OAuth consent screen**: audience **External**, and add the scope `https://www.googleapis.com/auth/drive.appdata`. It isn't a sensitive scope, so Google doesn't have to review the app.
4. **Publish** the app, so its status is "In production". While it's in "Testing", only the test users you list can connect, and their sign-ins stop working after 7 days.
5. Under **Clients**, make a **Web application** client with these redirect URIs:
   - `https://boomcat.me/api/stuff/google/callback`
   - `http://localhost:3000/api/stuff/google/callback`
6. Put its ID and secret in Vercel's environment variables, and in `.env.local` for local work:

   ```
   STUFF_GOOGLE_CLIENT_ID=
   STUFF_GOOGLE_CLIENT_SECRET=
   ```

Changing the secret signs every device out of Drive, because it also seals the sign-in cookie. Nobody loses anything; they connect again.

## Where things are kept

- **In the browser:** everything, in IndexedDB. The app reads and writes here, so it doesn't wait on the network.
- **In the person's Google Drive:** a copy, in a hidden folder only this app can open. `stuff.json` has the items and places, `settings.json` has the AI choice and keys, and each photo is two JPEGs.
- **On our server:** nothing. The only routes are under `/api/stuff/google`, which trade Google's sign-in for short-lived tokens. The long-lived token sits in the browser as a sealed, HttpOnly cookie.

If someone removes Magpie from their Google account's connected apps, Google deletes that hidden folder. Their devices still have their copies and upload them on the next connect.

## How it fits together

| Where | What |
| --- | --- |
| `lib/store.ts` | The items, places and settings in memory, and every way to change them |
| `lib/sync.ts`, `lib/merge.ts` | Reading Drive, merging, writing back. The newest edit to each item wins; each setting merges by itself |
| `../ai/` | The AI connected to the whole site: the settings and keys, the models on offer, and one request to ChatGPT, Claude or Gemini straight from the browser. Magpie keeps a copy of the settings so Drive can carry them |
| `lib/ai/tasks.ts` | The prompts, and reading what comes back: photo scans, lists, price checks, listings, questions |
| `lib/stats.ts`, `lib/search.ts` | The sums and the search, with no UI in them |
| `server/google.ts` | Google sign-in |

## Checks

```
npm run stuff:test          # merging, search, stats, parsing, exports
npm run ai:gemini-shape     # asks Google whether every app’s Gemini requests are well formed, without a key
```
