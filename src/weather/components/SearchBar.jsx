import { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, LocateFixed, Loader2, X, Clock3 } from 'lucide-react';
import { searchPlaces } from '../lib/api';
import { useDebounced } from '../../shared/hooks/useDebounced';
import './SearchBar.css';

/**
 * Type-ahead over the geocoding endpoint, with full keyboard support:
 * arrows move the active option, Enter selects it, Escape closes the list.
 */
export default function SearchBar({ onSelect, onLocate, recents, onClearRecents, busy }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [searching, setSearching] = useState(false);
  const [notFound, setNotFound] = useState(false);

  const debounced = useDebounced(query, 320);
  const boxRef = useRef(null);
  const inputRef = useRef(null);
  const listId = useId();

  useEffect(() => {
    const q = debounced.trim();
    if (q.length < 2) {
      setResults([]);
      setNotFound(false);
      setSearching(false);
      return;
    }
    const ac = new AbortController();
    setSearching(true);
    searchPlaces(q, ac.signal)
      .then((places) => {
        setResults(places);
        setNotFound(places.length === 0);
        setActive(places.length ? 0 : -1);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setResults([]);
      })
      .finally(() => !ac.signal.aborted && setSearching(false));
    return () => ac.abort();
  }, [debounced]);

  // Click-away closes the dropdown without stealing the click.
  useEffect(() => {
    const onDown = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, []);

  const options = query.trim().length >= 2 ? results : recents;
  const showRecents = query.trim().length < 2 && recents.length > 0;

  const choose = (place) => {
    onSelect(place);
    setQuery('');
    setResults([]);
    setOpen(false);
    inputRef.current?.blur();
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape') return setOpen(false);
    if (!open || !options.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => (i + 1) % options.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => (i - 1 + options.length) % options.length);
    } else if (e.key === 'Enter' && active >= 0) {
      e.preventDefault();
      choose(options[active]);
    }
  };

  return (
    <div className="search" ref={boxRef}>
      <div className="search-field">
        <Search size={17} className="search-lead" aria-hidden />
        <input
          ref={inputRef}
          type="text"
          className="search-input"
          placeholder="Search for a city…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          role="combobox"
          aria-expanded={open && options.length > 0}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
          spellCheck="false"
          autoComplete="off"
        />
        {searching && <Loader2 size={16} className="search-spin" aria-hidden />}
        {query && !searching && (
          <button className="search-clear" onClick={() => { setQuery(''); inputRef.current?.focus(); }} aria-label="Clear search">
            <X size={15} />
          </button>
        )}
        <button className="search-locate" onClick={onLocate} disabled={busy} title="Use my location">
          <LocateFixed size={16} aria-hidden />
          <span className="search-locate-label">My location</span>
        </button>
      </div>

      <AnimatePresence>
        {open && (options.length > 0 || notFound) && (
          <motion.div
            className="search-pop"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.14 }}
          >
            {showRecents && (
              <div className="search-pop-head">
                <span>Recent</span>
                <button onClick={onClearRecents}>Clear</button>
              </div>
            )}
            {notFound ? (
              <p className="search-empty">No places match “{query.trim()}”.</p>
            ) : (
              <ul className="search-list" id={listId} role="listbox">
                {options.map((place, i) => (
                  <li key={`${place.lat},${place.lon}`} role="option" aria-selected={i === active}>
                    <button
                      id={`${listId}-${i}`}
                      className={`search-option ${i === active ? 'is-active' : ''}`}
                      onMouseEnter={() => setActive(i)}
                      onClick={() => choose(place)}
                    >
                      {showRecents ? <Clock3 size={15} aria-hidden /> : <Search size={15} aria-hidden />}
                      <span className="search-option-name">{place.name}</span>
                      <span className="search-option-meta">
                        {[place.state, place.country].filter(Boolean).join(', ')}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
