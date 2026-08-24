import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Target, RotateCw, Lightbulb, Trophy, CornerDownLeft } from 'lucide-react';
import RangeMeter from './components/RangeMeter';
import GuessHistory from './components/GuessHistory';
import {
  MIN, RANGES, applyGuess, midpoint, newGame, perfectGuesses, scoreLabel, validateGuess,
} from './lib/game';
import { useLocalStorage } from '../shared/hooks/useLocalStorage';
import { useDocumentTitle } from '../shared/hooks/useDocumentTitle';
import './NumberGuesserApp.css';

export default function NumberGuesserApp() {
  useDocumentTitle('Number Guesser');

  const [max, setMax] = useLocalStorage('guesser:max', 100);
  const [best, setBest] = useLocalStorage('guesser:best', {});
  const [game, setGame] = useState(() => newGame(max));
  const [draft, setDraft] = useState('');
  const [error, setError] = useState(null);
  const inputRef = useRef(null);

  const start = (nextMax) => {
    setMax(nextMax);
    setGame(newGame(nextMax));
    setDraft('');
    setError(null);
    inputRef.current?.focus();
  };

  const submit = (e) => {
    e.preventDefault();
    const { value, error: err } = validateGuess(game, draft);
    if (err) {
      setError(err);
      return;
    }

    const next = applyGuess(game, value);
    setGame(next);
    setDraft('');
    setError(null);

    if (next.status === 'won') {
      const count = next.guesses.length;
      const current = best[next.max];
      if (!current || count < current) setBest({ ...best, [next.max]: count });
    }
  };

  // Keep the caret in the field between guesses — this is a typing game.
  useEffect(() => {
    if (game.status === 'playing') inputRef.current?.focus();
  }, [game.guesses.length, game.status]);

  const won = game.status === 'won';
  const attempts = game.guesses.length;
  const record = best[game.max];

  return (
    <div className="page ng">
      <header className="ng-head">
        <h1 className="ng-title">
          <Target size={22} aria-hidden />
          Number Guesser
        </h1>
        <p className="ng-sub">
          Pick a range and I&apos;ll think of a number. After each guess I&apos;ll tell you
          whether to go higher or lower — the meter shows how much ground you have left.
        </p>
      </header>

      <div className="ng-layout">
        <div className="ng-col">
          <section className="card ng-panel">
            <h2 className="card-title">Range</h2>
            <div className="ng-ranges" role="group" aria-label="Highest possible number">
              {RANGES.map((n) => (
                <button
                  key={n}
                  className={`ng-range ${n === game.max ? 'is-on' : ''}`}
                  onClick={() => start(n)}
                  aria-pressed={n === game.max}
                >
                  <span className="tnum">{n}</span>
                  {best[n] ? <span className="ng-range-best tnum">best {best[n]}</span> : null}
                </button>
              ))}
            </div>

            <p className="ng-prompt">
              I&apos;m thinking of a number from <strong className="tnum">{MIN}</strong> to{' '}
              <strong className="tnum">{game.max}</strong>.
            </p>

            <form className="ng-form" onSubmit={submit}>
              <div className="ng-input-wrap">
                <input
                  ref={inputRef}
                  className="ng-input tnum"
                  type="text"
                  inputMode="numeric"
                  value={draft}
                  onChange={(e) => { setDraft(e.target.value); setError(null); }}
                  placeholder={String(midpoint(game))}
                  disabled={won}
                  aria-label="Your guess"
                  aria-invalid={!!error}
                  autoComplete="off"
                />
                <kbd className="ng-kbd" aria-hidden><CornerDownLeft size={13} /></kbd>
              </div>
              <button className="ng-submit" type="submit" disabled={won}>Guess</button>
            </form>

            <div className="ng-msg-slot" role="status" aria-live="polite">
              <AnimatePresence mode="wait">
                {error && (
                  <motion.p
                    key={error}
                    className="ng-error"
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.16 }}
                  >
                    {error}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            <RangeMeter game={game} />

            <div className="ng-actions">
              <button className="ng-ghost" onClick={() => start(game.max)}>
                <RotateCw size={14} aria-hidden />
                New number
              </button>
              {!won && game.hi > game.lo && (
                <button className="ng-ghost" onClick={() => setDraft(String(midpoint(game)))}>
                  <Lightbulb size={14} aria-hidden />
                  Hint
                </button>
              )}
            </div>
          </section>
        </div>

        <div className="ng-col">
          <AnimatePresence>
            {won && (
              <motion.section
                className="card ng-win"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.28, ease: [0.22, 0.61, 0.36, 1] }}
              >
                <Trophy size={34} aria-hidden />
                <p className="ng-win-num tnum">{game.target}</p>
                <p className="ng-win-line">
                  Got it in <strong className="tnum">{attempts}</strong>{' '}
                  {attempts === 1 ? 'guess' : 'guesses'} — {scoreLabel(attempts, game.max).text.toLowerCase()}.
                </p>
                <p className="ng-win-meta">
                  Perfect play needs at most <span className="tnum">{perfectGuesses(game.max)}</span> for
                  this range{record === attempts ? ' · new personal best' : record ? ` · your best is ${record}` : ''}.
                </p>
                <button className="ng-submit ng-win-again" onClick={() => start(game.max)}>Play again</button>
              </motion.section>
            )}
          </AnimatePresence>

          {attempts > 0 && (
            <section className="card ng-panel">
              <div className="ng-hist-head">
                <h2 className="card-title">Your guesses</h2>
                <span className="ng-count tnum">{attempts}</span>
              </div>
              <GuessHistory guesses={game.guesses} />
            </section>
          )}

          {attempts === 0 && !won && (
            <div className="card ng-empty">
              <Target size={38} aria-hidden />
              <h2>Take a guess</h2>
              <p>
                Halving what&apos;s left each time is the fastest route — {game.max} needs
                no more than {perfectGuesses(game.max)} guesses that way.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
