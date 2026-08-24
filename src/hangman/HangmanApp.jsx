import { useEffect, useMemo, useState } from 'react';
import { SpellCheck2, SearchX, Loader2 } from 'lucide-react';
import PatternInput from './components/PatternInput';
import LetterOdds from './components/LetterOdds';
import WordResults from './components/WordResults';
import { cleanLetters, cleanPattern, letterOdds, matchWords } from './lib/match';
import { loadBucket, loadIndex } from './lib/words';
import { useLocalStorage } from '../shared/hooks/useLocalStorage';
import { useDocumentTitle } from '../shared/hooks/useDocumentTitle';
import './HangmanApp.css';

export default function HangmanApp() {
  useDocumentTitle('Hangman Cheatsheet');

  const [pattern, setPattern] = useState('');
  const [excluded, setExcluded] = useState('');
  const [strictBlanks, setStrictBlanks] = useLocalStorage('hangman:strict', false);

  const [bucket, setBucket] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const [total, setTotal] = useState(null);

  useEffect(() => {
    loadIndex().then((idx) => setTotal(idx.total));
  }, []);

  // Only the bucket matching the pattern's length is ever fetched.
  const length = pattern.length;
  useEffect(() => {
    if (!length) {
      setBucket(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setLoadError(null);
    loadBucket(length)
      .then((words) => !cancelled && setBucket({ length, words }))
      .catch((err) => !cancelled && setLoadError(err.message))
      .finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };
  }, [length]);

  const matches = useMemo(() => {
    if (!bucket || bucket.length !== length || !length) return null;
    return matchWords(bucket.words, pattern, excluded, strictBlanks);
  }, [bucket, length, pattern, excluded, strictBlanks]);

  const odds = useMemo(
    () => (matches?.length ? letterOdds(matches, pattern, excluded) : []),
    [matches, pattern, excluded],
  );

  const ruleOut = (letter) => setExcluded(cleanLetters(excluded + letter));

  return (
    <div className="page hm">
      <header className="hm-head">
        <h1 className="hm-title">
          <SpellCheck2 size={22} aria-hidden />
          Hangman Cheatsheet
        </h1>
        <p className="hm-sub">
          Type what you can see, dots for the blanks. Every word in the dictionary
          that still fits shows up below, ranked by which letter is worth guessing next.
          {total ? <> Searching <span className="tnum">{total.toLocaleString()}</span> words.</> : null}
        </p>
      </header>

      <div className="hm-layout">
        <div className="hm-col">
          <PatternInput
            pattern={pattern}
            onPattern={(v) => setPattern(cleanPattern(v))}
            excluded={excluded}
            onExcluded={(v) => setExcluded(cleanLetters(v))}
            strictBlanks={strictBlanks}
            onStrictBlanks={setStrictBlanks}
          />
          {matches?.length > 0 && (
            <LetterOdds odds={odds} total={matches.length} onGuess={ruleOut} />
          )}
        </div>

        <div className="hm-col">
          {!length && <Placeholder onExample={() => setPattern('a.ple')} />}
          {length > 0 && loading && !matches && <Busy />}
          {loadError && <Message title="Couldn't load the word list" body={loadError} />}
          {matches?.length === 0 && (
            <Message
              icon={SearchX}
              title="No words fit that"
              body={
                strictBlanks
                  ? 'Check for a typo — or try turning off the “blanks can’t repeat a revealed letter” rule if you pasted a partial word rather than a live hangman board.'
                  : 'Check the pattern length and your ruled-out letters.'
              }
            />
          )}
          {matches?.length > 0 && <WordResults words={matches} />}
        </div>
      </div>
    </div>
  );
}

function Placeholder({ onExample }) {
  return (
    <div className="hm-state card">
      <SpellCheck2 size={42} aria-hidden />
      <h2>Start typing a pattern</h2>
      <p>
        Five blanks is <code>.....</code> — as letters get revealed, fill them in and the
        list narrows fast.
      </p>
      <button className="hm-example" onClick={onExample}>Try <code>a.ple</code></button>
    </div>
  );
}

function Busy() {
  return (
    <div className="hm-state card">
      <Loader2 size={30} className="hm-spin" aria-hidden />
      <p>Loading word list…</p>
    </div>
  );
}

function Message({ icon: Icon = SearchX, title, body }) {
  return (
    <div className="hm-state card">
      <Icon size={38} aria-hidden />
      <h2>{title}</h2>
      <p>{body}</p>
    </div>
  );
}
