/**
 * Two possible sources for the same four fields — movie name, wiki link,
 * budget, box office.
 *
 * `AWS` is the original endpoint. As of Aug 2026 it answers HTTP 200 with
 * `{"message": ""}` for every input, including no parameters at all, so its
 * backing data is gone. It's kept here so that flipping SOURCE back is a
 * one-line change once it's fixed.
 *
 * `wikidata` is the live default. Budget (P2130) and box office (P2142) are
 * structured properties there, and every film item carries its Wikipedia
 * sitelink, so it answers the same question without an API key.
 */
export const SOURCE = 'wikidata';

const AWS_ENDPOINT = 'https://c5r5fokuj3.execute-api.us-east-2.amazonaws.com/movies';
const WDQS = 'https://query.wikidata.org/sparql';

export class ApiError extends Error {}

/** Original endpoint. Left intact; see the note above. */
export async function searchViaAws(name, signal) {
  const url = `${AWS_ENDPOINT}?url=test&name=${encodeURIComponent(name)}`;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new ApiError(`Movie service returned ${res.status}.`);
  const data = await res.json();
  if (!Array.isArray(data) || data.length === 0) return [];
  return data.map((row) => ({
    id: row.wiki_link || row.movie_name,
    name: row.movie_name,
    wiki: row.wiki_link || null,
    budget: parseMoney(row.budget),
    box: parseMoney(row['box-office']),
    currency: 'USD',
    year: null,
  }));
}

const WD_API = 'https://www.wikidata.org/w/api.php';

/**
 * Step 1 — ask MediaWiki's search for films matching the term, in relevance
 * order. `haswbstatement:P31=Q11424` restricts it to films.
 *
 * Relevance order is the whole point of doing this separately: SPARQL has no
 * concept of it, so a single federated query loses the ranking and buries
 * things. The 2026 Michael Jackson biopic is ranked #1 for "michael" here but
 * came back unordered (and, being unreleased, sorted last by box office) when
 * the ranking was thrown away.
 */
async function searchIds(term, signal) {
  const params = new URLSearchParams({
    action: 'query',
    list: 'search',
    srsearch: `${term} haswbstatement:P31=Q11424`,
    srlimit: '50',
    format: 'json',
    origin: '*',
  });

  const res = await fetch(`${WD_API}?${params}`, { signal });
  if (!res.ok) throw new ApiError(`Movie search returned ${res.status}.`);
  const json = await res.json();
  return (json.query?.search ?? []).map((r) => r.title);
}

/** Step 2 — pull the figures for exactly those items, nothing more. */
const query = (ids) => `
SELECT ?film ?filmLabel ?budget ?budgetCurLabel ?box ?boxCurLabel ?date ?article WHERE {
  VALUES ?film { ${ids.map((id) => `wd:${id}`).join(' ')} }
  OPTIONAL { ?film p:P2130/psv:P2130 ?bv . ?bv wikibase:quantityAmount ?budget ; wikibase:quantityUnit ?budgetCur . }
  OPTIONAL { ?film p:P2142/psv:P2142 ?xv . ?xv wikibase:quantityAmount ?box   ; wikibase:quantityUnit ?boxCur . }
  OPTIONAL { ?film wdt:P577 ?date . }
  OPTIONAL { ?article schema:about ?film ; schema:isPartOf <https://en.wikipedia.org/> . }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
}`;

export async function searchMovies(term, signal) {
  const q = term.trim();
  if (!q) return [];

  let ids;
  try {
    ids = await searchIds(q, signal);
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    if (err instanceof ApiError) throw err;
    throw new ApiError('Could not reach the movie database. Check your connection.');
  }
  if (!ids.length) return [];

  let res;
  try {
    res = await fetch(`${WDQS}?query=${encodeURIComponent(query(ids))}`, {
      signal,
      headers: { Accept: 'application/sparql-results+json' },
    });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new ApiError('Could not reach the movie database. Check your connection.');
  }

  if (res.status === 429) throw new ApiError('Too many searches at once — give it a few seconds.');
  if (!res.ok) throw new ApiError(`Movie database returned ${res.status}.`);

  const json = await res.json();
  return collapse(json.results.bindings, ids);
}

/**
 * Wikidata stores several box-office figures per film (worldwide, domestic,
 * opening weekend), which arrive as separate rows. Collapse to one row per
 * film and keep the largest — that's the worldwide gross people mean.
 */
function collapse(rows, order) {
  const byFilm = new Map();

  for (const r of rows) {
    const id = r.film.value;
    const existing = byFilm.get(id) ?? {
      id,
      name: r.filmLabel?.value ?? 'Untitled',
      wiki: r.article?.value ?? null,
      budget: null,
      box: null,
      currency: r.boxCurLabel?.value ?? r.budgetCurLabel?.value ?? null,
      year: r.date?.value ? Number(r.date.value.slice(0, 4)) : null,
    };

    const budget = num(r.budget?.value);
    const box = num(r.box?.value);
    if (budget !== null) existing.budget = Math.max(existing.budget ?? 0, budget);
    if (box !== null) existing.box = Math.max(existing.box ?? 0, box);
    existing.wiki ??= r.article?.value ?? null;
    existing.year ??= r.date?.value ? Number(r.date.value.slice(0, 4)) : null;

    byFilm.set(id, existing);
  }

  // A Wikidata item with no label falls back to its Q-number; that's noise.
  // Results stay in search-relevance order — an earlier version re-sorted by
  // box office, which pushed unreleased films to the bottom of the list.
  const rank = new Map(order.map((id, i) => [id, i]));
  return [...byFilm.values()]
    .filter((m) => !/^Q\d+$/.test(m.name))
    .sort((a, b) => (rank.get(qid(a.id)) ?? 999) - (rank.get(qid(b.id)) ?? 999));
}

const qid = (uri) => uri.split('/').pop();

const num = (v) => {
  if (v == null) return null;
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : null;
};

/** The AWS payload sent pre-formatted strings like "$139 million". */
function parseMoney(raw) {
  if (!raw) return null;
  const text = String(raw).replace(/,/g, '');
  const match = text.match(/([\d.]+)\s*(billion|million|thousand)?/i);
  if (!match) return null;
  const scale = { billion: 1e9, million: 1e6, thousand: 1e3 }[match[2]?.toLowerCase()] ?? 1;
  const value = Number(match[1]) * scale;
  return Number.isFinite(value) && value > 0 ? value : null;
}
