export const RANGES = [10, 25, 50, 100, 500, 1000];

/** Both ends are inclusive: the "100" chip really can be the answer. */
export const MIN = 1;

export const randomTarget = (max) => Math.floor(Math.random() * (max - MIN + 1)) + MIN;

/**
 * Binary search halves the candidates each time, so this is the number of
 * guesses a perfect player needs in the worst case. Used to score the player
 * rather than just counting attempts.
 */
export const perfectGuesses = (max) => Math.ceil(Math.log2(max - MIN + 1));

export function newGame(max) {
  return {
    max,
    target: randomTarget(max),
    guesses: [],
    lo: MIN,
    hi: max,
    status: 'playing',
  };
}

/**
 * `lo`/`hi` track what the guesses have actually ruled out — that window is
 * what the meter draws, and it's the honest measure of progress (a lucky guess
 * near the answer narrows things far more than a count of attempts shows).
 */
export function applyGuess(game, value) {
  if (game.status !== 'playing') return game;

  const verdict = value === game.target ? 'correct' : value > game.target ? 'high' : 'low';
  const guesses = [...game.guesses, { value, verdict }];

  // A correct guess collapses the window onto the answer, so the meter ends
  // on a single number rather than freezing at whatever was left.
  if (verdict === 'correct') {
    return { ...game, guesses, lo: value, hi: value, status: 'won' };
  }

  return {
    ...game,
    guesses,
    lo: verdict === 'low' ? Math.max(game.lo, value + 1) : game.lo,
    hi: verdict === 'high' ? Math.min(game.hi, value - 1) : game.hi,
    status: 'playing',
  };
}

/**
 * Guard the input before it reaches the game. Repeating a guess or guessing
 * outside what you've already ruled out isn't a *loss*, it just wastes a turn —
 * so it's rejected with an explanation instead of being counted.
 */
export function validateGuess(game, raw) {
  const text = String(raw).trim();
  if (!text) return { error: 'Type a number first.' };
  if (!/^-?\d+$/.test(text)) return { error: 'Whole numbers only.' };

  const value = Number(text);
  if (value < MIN || value > game.max) {
    return { error: `Out of range — pick something from ${MIN} to ${game.max}.` };
  }
  if (game.guesses.some((g) => g.value === value)) {
    return { error: `You already tried ${value}.` };
  }
  if (value < game.lo || value > game.hi) {
    return { error: `Your earlier guesses already rule that out — it's between ${game.lo} and ${game.hi}.` };
  }
  return { value };
}

/** What a perfect player would guess next, for the hint button. */
export const midpoint = (game) => Math.floor((game.lo + game.hi) / 2);

export function scoreLabel(count, max) {
  const perfect = perfectGuesses(max);
  if (count <= Math.ceil(perfect / 2)) return { tone: 'great', text: 'Outstanding' };
  if (count <= perfect) return { tone: 'good', text: 'Sharp' };
  if (count <= perfect + 3) return { tone: 'good', text: 'Solid' };
  return { tone: 'plain', text: 'Got there' };
}
