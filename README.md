# Three-Handed Five Crowns v2.1.9

## Run

```sh
npm start
```

The server listens on `PORT` (default `8080`) and `HOST` (default `0.0.0.0`).

## All-time scores

Each completed game's three final scores are stored in JSON. The game shows the five highest and five lowest entries with player names and `(Bot)` labels. **Hide Bots** switches both boards to their top-five human-only results, and **Show Bots** restores all results. Settings includes a confirmed **Reset High & Low Scores** action.

The pencil beside your player name edits the display name for the current session. The same pencil is available when initially choosing a seat. Custom names are used in game messages, round results, and all-time scores.

For durable production storage, the app checks these locations in order:

1. `SCORE_HISTORY_FILE`, when explicitly configured.
2. `/var/data/five-crowns-score-history.json`, when a Render disk is attached at `/var/data`.
3. `score-history.json` beside `server.js` for local or ephemeral storage.

When a Render disk is present, the server also imports and deduplicates entries from the legacy `/var/data/score-history.json` filename before saving the combined history to the Five Crowns-specific file.

Without persistent storage, score history may be lost during a deploy or instance replacement.

## Test

```sh
npm test
```
