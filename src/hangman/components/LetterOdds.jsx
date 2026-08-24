import { motion } from 'framer-motion';
import { Lightbulb } from 'lucide-react';
import './LetterOdds.css';

/**
 * Ranked by the share of remaining candidates containing each letter — one
 * measure, one axis, magnitude encoded by bar length. Every bar is the same
 * hue because rank is already carried by order and by the direct labels;
 * colouring by rank would repaint the list on every keystroke.
 */
export default function LetterOdds({ odds, total, onGuess }) {
  const shown = odds.filter((o) => o.count > 0).slice(0, 10);
  if (!shown.length) return null;

  const best = shown[0];
  const certain = shown.filter((o) => o.count === total);

  return (
    <section className="odds card">
      <h2 className="card-title">
        <Lightbulb size={13} aria-hidden />
        Best letter to guess next
      </h2>

      <p className="odds-lede">
        {certain.length > 0 ? (
          <>
            <strong>{certain.map((o) => o.letter.toUpperCase()).join(', ')}</strong>
            {certain.length > 1 ? ' are' : ' is'} in every remaining word — guess
            {certain.length > 1 ? ' those' : ' it'} first.
          </>
        ) : (
          <>
            <strong>{best.letter.toUpperCase()}</strong> appears in{' '}
            <span className="tnum">{Math.round(best.share * 100)}%</span> of the{' '}
            <span className="tnum">{total.toLocaleString()}</span> words still possible.
          </>
        )}
      </p>

      <ul className="odds-list">
        {shown.map((o, i) => (
          <li key={o.letter}>
            <button
              className={`odds-row ${i === 0 ? 'is-best' : ''}`}
              onClick={() => onGuess(o.letter)}
              title={`Rule out “${o.letter}” — adds it to your wrong guesses`}
            >
              <span className="odds-letter">{o.letter}</span>
              <span className="odds-track">
                <motion.span
                  className="odds-bar"
                  initial={false}
                  animate={{ width: `${o.share * 100}%` }}
                  transition={{ duration: 0.3, ease: [0.22, 0.61, 0.36, 1] }}
                />
              </span>
              <span className="odds-value tnum">{Math.round(o.share * 100)}%</span>
            </button>
          </li>
        ))}
      </ul>

      <p className="odds-foot">Click a letter to rule it out.</p>
    </section>
  );
}
