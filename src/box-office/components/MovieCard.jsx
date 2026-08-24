import { motion } from 'framer-motion';
import { ExternalLink, Clapperboard } from 'lucide-react';
import { exact, money, multiple, verdict } from '../lib/format';
import './MovieCard.css';

export default function MovieCard({ movie, index, scaleMax }) {
  const ratio = multiple(movie.box, movie.budget);
  const call = verdict(ratio);

  return (
    <motion.article
      className="mv card"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.26, delay: Math.min(index, 12) * 0.03 }}
    >
      <header className="mv-head">
        <h3 className="mv-name">
          {movie.name}
          {movie.year ? <span className="mv-year tnum">{movie.year}</span> : null}
        </h3>
        {call && <span className={`mv-verdict is-${call.tone}`}>{call.text}</span>}
      </header>

      <div className="mv-figures">
        <div className="mv-fig">
          <p className="mv-fig-label">Budget</p>
          <p className="mv-fig-value tnum" title={exact(movie.budget, movie.currency)}>
            {money(movie.budget, movie.currency)}
          </p>
        </div>
        <div className="mv-fig">
          <p className="mv-fig-label">Box office</p>
          <p className="mv-fig-value tnum" title={exact(movie.box, movie.currency)}>
            {money(movie.box, movie.currency)}
          </p>
        </div>
        <div className="mv-fig">
          <p className="mv-fig-label">Return</p>
          <p className="mv-fig-value tnum">{ratio ? `${ratio.toFixed(1)}×` : '—'}</p>
        </div>
      </div>

      {/* Both bars share one scale across the whole result set, so cards are
          directly comparable rather than each being self-normalised. */}
      {(movie.budget || movie.box) && (
        <div className="mv-bars">
          <Bar label="Budget" value={movie.budget} max={scaleMax} kind="budget" />
          <Bar label="Box office" value={movie.box} max={scaleMax} kind="box" />
        </div>
      )}

      {movie.wiki ? (
        <a className="mv-link" href={movie.wiki} target="_blank" rel="noreferrer">
          <ExternalLink size={14} aria-hidden />
          Wikipedia
        </a>
      ) : (
        <span className="mv-link is-off">
          <Clapperboard size={14} aria-hidden />
          No Wikipedia article
        </span>
      )}
    </motion.article>
  );
}

function Bar({ label, value, max, kind }) {
  const pct = value && max ? Math.max((value / max) * 100, 0.6) : 0;
  return (
    <div className="mv-bar-row">
      <span className="mv-bar-label">{label}</span>
      <span className="mv-bar-track">
        <motion.span
          className={`mv-bar is-${kind}`}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.45, ease: [0.22, 0.61, 0.36, 1] }}
        />
      </span>
    </div>
  );
}
