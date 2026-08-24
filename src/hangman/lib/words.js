/**
 * Words are pre-split by length into public/words/{n}.txt (see
 * scripts/build-words.mjs). A search only ever touches one length, so we fetch
 * one 60–330 KB bucket instead of the whole 4 MB dictionary — and cache it.
 */
const cache = new Map();
const inflight = new Map();

export async function loadBucket(length) {
  if (cache.has(length)) return cache.get(length);
  if (inflight.has(length)) return inflight.get(length);

  const promise = fetch(`${import.meta.env.BASE_URL}words/${length}.txt`)
    .then((res) => {
      if (!res.ok) throw new Error(`No word list for ${length}-letter words.`);
      return res.text();
    })
    .then((text) => {
      const words = text.split('\n').filter(Boolean);
      cache.set(length, words);
      inflight.delete(length);
      return words;
    })
    .catch((err) => {
      inflight.delete(length);
      throw err;
    });

  inflight.set(length, promise);
  return promise;
}

let indexPromise = null;
export function loadIndex() {
  indexPromise ??= fetch(`${import.meta.env.BASE_URL}words/index.json`)
    .then((r) => (r.ok ? r.json() : { counts: {}, total: 0 }))
    .catch(() => ({ counts: {}, total: 0 }));
  return indexPromise;
}
