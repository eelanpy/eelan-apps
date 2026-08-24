import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Clapperboard, Search, Loader2, SearchX, TriangleAlert } from 'lucide-react';
import MovieCard from './components/MovieCard';
import { searchMovies } from './lib/api';
import { useDocumentTitle } from '../shared/hooks/useDocumentTitle';
import './BoxOfficeApp.css';

const EXAMPLES = ['Spider-Man', 'Jurassic Park', 'Blade Runner', 'Toy Story', 'Dune'];

export default function BoxOfficeApp() {
  useDocumentTitle('Box Office & Budget Finder');

  const [term, setTerm] = useState('');
  const [results, setResults] = useState(null);
  const [status, setStatus] = useState('idle'); // idle | loading | done | error
  const [error, setError] = useState(null);
  const [searched, setSearched] = useState('');
  const controller = useRef(null);
  const inputRef = useRef(null);

  const run = useCallback(async (raw) => {
    const q = raw.trim();
    if (!q) return;

    controller.current?.abort();
    const ac = new AbortController();
    controller.current = ac;

    setStatus('loading');
    setError(null);
    setSearched(q);

    try {
      const movies = await searchMovies(q, ac.signal);
      if (ac.signal.aborted) return;
      setResults(movies);
      setStatus('done');
    } catch (err) {
      if (err.name === 'AbortError') return;
      setError(err.message);
      setStatus('error');
    }
  }, []);

  useEffect(() => () => controller.current?.abort(), []);

  const submit = (e) => {
    e.preventDefault();
    run(term);
  };

  // One scale across every card, so bar lengths compare between films.
  const scaleMax = results?.length
    ? Math.max(...results.flatMap((m) => [m.budget ?? 0, m.box ?? 0]))
    : 0;

  return (
    <div className="page bo">
      <header className="bo-head">
        <h1 className="bo-title">
          <Clapperboard size={22} aria-hidden />
          Box Office &amp; Budget Finder
        </h1>
        <p className="bo-sub">
          Search any film and see what it cost against what it made. Every match for
          your search shows up, with a link straight through to Wikipedia.
        </p>
      </header>

      <form className="bo-form" onSubmit={submit}>
        <div className="bo-field">
          <Search size={17} className="bo-lead" aria-hidden />
          <input
            ref={inputRef}
            className="bo-input"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="Type a movie name…"
            autoFocus
            spellCheck="false"
            autoComplete="off"
            aria-label="Movie name"
          />
          {status === 'loading' && <Loader2 size={16} className="bo-spin" aria-hidden />}
        </div>
        <button className="bo-submit" type="submit" disabled={!term.trim() || status === 'loading'}>
          Search
        </button>
      </form>

      <div className="bo-examples">
        <span className="bo-examples-label">Try</span>
        {EXAMPLES.map((name) => (
          <button
            key={name}
            className="bo-chip"
            onClick={() => { setTerm(name); run(name); }}
          >
            {name}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {status === 'idle' && (
          <motion.div key="idle" className="card bo-state" exit={{ opacity: 0 }}>
            <Clapperboard size={40} aria-hidden />
            <h2>Search for a film</h2>
            <p>Partial names work — “spider” finds every Spider-Man picture at once.</p>
          </motion.div>
        )}

        {status === 'loading' && (
          <motion.div key="load" className="bo-grid" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {Array.from({ length: 6 }, (_, i) => <div key={i} className="card bo-sk" />)}
          </motion.div>
        )}

        {status === 'error' && (
          <motion.div key="err" className="card bo-state" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <TriangleAlert size={38} className="bo-warn" aria-hidden />
            <h2>Search failed</h2>
            <p>{error}</p>
            <button className="bo-submit bo-retry" onClick={() => run(searched)}>Try again</button>
          </motion.div>
        )}

        {status === 'done' && results.length === 0 && (
          <motion.div key="none" className="card bo-state" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <SearchX size={38} aria-hidden />
            <h2>No films match “{searched}”</h2>
            <p>Check the spelling, or try a shorter piece of the title.</p>
          </motion.div>
        )}

        {status === 'done' && results.length > 0 && (
          <motion.div key={searched} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <p className="bo-count">
              <strong className="tnum">{results.length}</strong>
              {results.length === 1 ? ' film' : ' films'} matching “{searched}”
            </p>
            <div className="bo-grid">
              {results.map((movie, i) => (
                <MovieCard key={movie.id} movie={movie} index={i} scaleMax={scaleMax} />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
