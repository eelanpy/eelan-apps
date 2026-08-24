import { motion } from 'framer-motion';
import { ArrowDown, ArrowUp, Check } from 'lucide-react';
import './GuessHistory.css';

const VERDICTS = {
  high: { icon: ArrowDown, label: 'Too high — go lower' },
  low: { icon: ArrowUp, label: 'Too low — go higher' },
  correct: { icon: Check, label: 'Correct' },
};

/** Newest first, so the guess you just made is always the one under your eyes. */
export default function GuessHistory({ guesses }) {
  if (!guesses.length) return null;

  return (
    <ol className="hist">
      {[...guesses].reverse().map((g, i) => {
        const { icon: Icon, label } = VERDICTS[g.verdict];
        return (
          <motion.li
            key={g.value}
            className={`hist-row is-${g.verdict}`}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
          >
            <span className="hist-n tnum">{guesses.length - i}</span>
            <span className="hist-value tnum">{g.value}</span>
            <span className="hist-verdict">
              <Icon size={14} aria-hidden />
              {label}
            </span>
          </motion.li>
        );
      })}
    </ol>
  );
}
