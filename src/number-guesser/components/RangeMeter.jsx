import { motion } from 'framer-motion';
import { MIN } from '../lib/game';
import './RangeMeter.css';

/**
 * The window of numbers still possible, drawn to scale. Every guess trims one
 * side, so the highlighted band shrinking is the real feedback — far more
 * legible than a running count of attempts.
 */
export default function RangeMeter({ game }) {
  const { max, lo, hi, guesses, status } = game;
  const span = max - MIN;
  const pct = (n) => ((n - MIN) / span) * 100;

  const remaining = hi - lo + 1;

  return (
    <div className="meter">
      <div className="meter-headline">
        <span className="meter-label">Still possible</span>
        <span className="meter-remaining tnum">
          {remaining.toLocaleString()}
          <span className="meter-remaining-unit">{remaining === 1 ? ' number' : ' numbers'}</span>
        </span>
      </div>

      <div className="meter-track">
        <motion.div
          className={`meter-window ${status === 'won' ? 'is-won' : ''}`}
          initial={false}
          animate={{ left: `${pct(lo)}%`, width: `${Math.max((remaining / (span + 1)) * 100, 1.2)}%` }}
          transition={{ duration: 0.4, ease: [0.22, 0.61, 0.36, 1] }}
        />

        {guesses.map((g) => (
          <span
            key={g.value}
            className={`meter-pin is-${g.verdict}`}
            style={{ left: `${pct(g.value)}%` }}
            title={`${g.value} — too ${g.verdict}`}
          />
        ))}
      </div>

      <div className="meter-scale">
        <span className="tnum">{MIN}</span>
        {status === 'playing' && remaining <= span && (
          <span className="meter-bounds tnum">
            {lo} – {hi}
          </span>
        )}
        <span className="tnum">{max}</span>
      </div>
    </div>
  );
}
