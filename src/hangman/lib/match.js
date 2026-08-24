export const ALPHABET = 'abcdefghijklmnopqrstuvwxyz'.split('');

/** Anything that isn't a letter or a blank is dropped as you type. */
export function cleanPattern(raw) {
  return raw.toLowerCase().replace(/[^a-z._?\s-]/g, '').replace(/[_?\s-]/g, '.');
}

export function cleanLetters(raw) {
  return [...new Set(raw.toLowerCase().replace(/[^a-z]/g, ''))].join('');
}

/** The letters already revealed in the pattern. */
export function revealedLetters(pattern) {
  return new Set([...pattern].filter((c) => c !== '.'));
}

/**
 * Matching is done by hand rather than by building a RegExp from user input —
 * it avoids escaping bugs and is faster over a 30k-word bucket.
 *
 * `strictBlanks` encodes the rule that makes this a *hangman* solver rather
 * than a plain wildcard search: when you guess a letter, every occurrence of it
 * is revealed at once, so a remaining blank can never be a letter that's
 * already showing. Turning it off gives you a plain pattern match.
 */
export function matchWords(words, pattern, excluded, strictBlanks = true) {
  const banned = new Set(excluded);
  if (strictBlanks) for (const c of revealedLetters(pattern)) banned.add(c);

  const len = pattern.length;
  const out = [];

  outer: for (let w = 0; w < words.length; w += 1) {
    const word = words[w];
    for (let i = 0; i < len; i += 1) {
      const p = pattern[i];
      const c = word[i];
      if (p === '.') {
        if (banned.has(c)) continue outer;
      } else if (p !== c) {
        continue outer;
      }
    }
    out.push(word);
  }
  return out;
}

/**
 * How useful each untried letter would be, as the share of the remaining
 * candidates that contain it. Counting distinct words (not occurrences) is what
 * matters — guessing a letter tells you whether it's in the word at all.
 */
export function letterOdds(candidates, pattern, excluded) {
  const skip = new Set([...excluded, ...revealedLetters(pattern)]);
  const counts = new Map();

  for (const word of candidates) {
    const seen = new Set(word);
    for (const c of seen) {
      if (skip.has(c)) continue;
      counts.set(c, (counts.get(c) ?? 0) + 1);
    }
  }

  const total = candidates.length || 1;
  return ALPHABET
    .filter((c) => !skip.has(c))
    .map((letter) => ({
      letter,
      count: counts.get(letter) ?? 0,
      share: (counts.get(letter) ?? 0) / total,
    }))
    .sort((a, b) => b.count - a.count || a.letter.localeCompare(b.letter));
}

export const titleWord = (w) => w.charAt(0).toUpperCase() + w.slice(1);
