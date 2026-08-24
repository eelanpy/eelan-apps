# eelan.apps

Four small React apps behind one shell — shared design tokens, one nav bar,
client-side routing, and per-app code splitting.

| Route | App | Data source |
|---|---|---|
| `/weather` | Weather | OpenWeather geocoding + current + 5-day/3-hour forecast |
| `/hangman` | Hangman Cheatsheet | 234k-word dictionary, bundled |
| `/guesser` | Number Guesser | none |
| `/box-office` | Box Office & Budget Finder | Wikidata (search + SPARQL) |

## Running locally

```bash
npm install
cp .env.example .env     # then paste your OpenWeather key in
npm run dev
```

## Adding an app

1. Create `src/<your-app>/YourApp.jsx`.
2. Add one entry to [`src/apps.config.jsx`](src/apps.config.jsx).

The nav bar, routes and lazy-loading all read from that list. Use the tokens in
`src/styles/tokens.css` and the shared `.page` / `.card` / `.card-title` classes
so a new app matches the rest.

## Deploying to GitHub Pages

Pushing to `main` triggers [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml),
which builds and publishes automatically. Three things make it work:

- **Base path** — a project page lives at `https://<user>.github.io/<repo>/`, so
  every asset needs that prefix. `vite.config.js` reads `GITHUB_REPOSITORY`,
  which Actions sets for free, so the repo name is never hard-coded.
- **Deep links** — Pages has no server-side routing, so a refresh on `/hangman`
  would 404. The build writes a copy of `index.html` to `404.html`; Pages serves
  it, the SPA boots, and the router renders the right screen.
- **The API key** — injected at build time from the `VITE_OWM_KEY` repository
  secret, so it isn't in the source.

### The API key is public once deployed

This is a browser-only app, so whatever key it builds with ends up readable in
the published JavaScript. A repository secret keeps it out of the *source*, not
out of the *bundle*. Use a free OpenWeather key with usage limits — never a paid
one. If it gets abused, revoke it and rotate the secret.

The other two data sources (Wikidata, and the bundled word list) need no key.

## Regenerating the word list

`public/words/{n}.txt` holds the dictionary split by word length, so a hangman
search fetches one 60–330 KB file instead of the full 4 MB:

```bash
node scripts/build-words.mjs path/to/data.json
```
