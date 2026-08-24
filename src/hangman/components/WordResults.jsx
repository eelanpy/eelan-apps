import { useState } from 'react';
import { motion } from 'framer-motion';
import { ListChecks } from 'lucide-react';
import { titleWord } from '../lib/match';
import './WordResults.css';

const PAGE = 200;

export default function WordResults({ words }) {
  const [shown, setShown] = useState(PAGE);
  const visible = words.slice(0, shown);

  return (
    <section className="words card">
      <header className="words-head">
        <h2 className="card-title">
          <ListChecks size={13} aria-hidden />
          Possible words
        </h2>
        <span className="words-count tnum">
          {words.length.toLocaleString()}
          <span className="words-count-unit">{words.length === 1 ? ' match' : ' matches'}</span>
        </span>
      </header>

      <ul className="words-grid">
        {visible.map((word, i) => (
          <motion.li
            key={word}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, delay: Math.min(i, 24) * 0.008 }}
          >
            <span className="words-item">{titleWord(word)}</span>
          </motion.li>
        ))}
      </ul>

      {words.length > shown && (
        <button className="words-more" onClick={() => setShown((n) => n + PAGE * 2)}>
          Show more — {(words.length - shown).toLocaleString()} still hidden
        </button>
      )}
    </section>
  );
}
