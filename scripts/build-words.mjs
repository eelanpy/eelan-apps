/**
 * Turns the 4.1 MB `{ "words": [...] }` dictionary into one newline-separated
 * file per word length under public/words/.
 *
 * The cheatsheet only ever searches words of a single length, so the app
 * fetches one 60–330 KB bucket instead of the whole 4 MB list. Dropping the
 * JSON quoting and commas alone saves ~40%.
 *
 *   node scripts/build-words.mjs [path-to-data.json]
 */
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';

const SOURCE = process.argv[2]
  ?? resolve(process.env.HOME, 'Documents/eelan_react/reactmega/src/dataFiles/data.json');
const OUT = resolve(import.meta.dirname, '../public/words');

const raw = JSON.parse(readFileSync(SOURCE, 'utf8'));
const words = Array.isArray(raw) ? raw : raw.words;
if (!Array.isArray(words)) throw new Error('Expected an array, or an object with a "words" array.');

const buckets = new Map();
let skipped = 0;

for (const entry of words) {
  const word = String(entry).toLowerCase().trim();
  // Hangman blanks are single letters, so hyphenated and apostrophised
  // entries ("jean-pierre") can never be a valid answer.
  if (!/^[a-z]+$/.test(word)) { skipped += 1; continue; }
  if (!buckets.has(word.length)) buckets.set(word.length, new Set());
  buckets.get(word.length).add(word);
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

const index = {};
let total = 0;

for (const [length, set] of [...buckets].sort((a, b) => a[0] - b[0])) {
  const list = [...set].sort();
  const body = list.join('\n');
  writeFileSync(join(OUT, `${length}.txt`), body);
  index[length] = list.length;
  total += list.length;
  console.log(`  ${String(length).padStart(2)} letters  ${String(list.length).padStart(6)} words  ${(body.length / 1024).toFixed(0)} KB`);
}

writeFileSync(join(OUT, 'index.json'), JSON.stringify({ counts: index, total }, null, 2));
console.log(`\n${total.toLocaleString()} words across ${buckets.size} buckets (${skipped} skipped).`);
