import { motion } from 'framer-motion';
import { CloudSun, TriangleAlert, RotateCw } from 'lucide-react';
import './States.css';

const SUGGESTIONS = [
  { name: 'London', state: '', country: 'GB', lat: 51.5073219, lon: -0.1276474, label: 'London, GB' },
  { name: 'New York', state: 'New York', country: 'US', lat: 40.7127281, lon: -74.0060152, label: 'New York, US' },
  { name: 'Tokyo', state: '', country: 'JP', lat: 35.6828387, lon: 139.7594549, label: 'Tokyo, JP' },
  { name: 'Colombo', state: '', country: 'LK', lat: 6.9349969, lon: 79.8538463, label: 'Colombo, LK' },
  { name: 'Sydney', state: 'New South Wales', country: 'AU', lat: -33.8698439, lon: 151.2082848, label: 'Sydney, AU' },
];

export function EmptyState({ onSelect }) {
  return (
    <motion.div
      className="state card"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <CloudSun size={46} className="state-icon" aria-hidden />
      <h2 className="state-title">Start with a city</h2>
      <p className="state-copy">
        Search anywhere in the world, or use your current location. You&apos;ll get conditions now,
        a 30-hour temperature trend, and a five-day outlook.
      </p>
      <div className="state-chips">
        {SUGGESTIONS.map((place) => (
          <button key={place.label} className="chip" onClick={() => onSelect(place)}>
            {place.name}
          </button>
        ))}
      </div>
    </motion.div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="state card state-error">
      <TriangleAlert size={38} className="state-icon state-icon-warn" aria-hidden />
      <h2 className="state-title">Couldn&apos;t load that forecast</h2>
      <p className="state-copy">{message}</p>
      {onRetry && (
        <button className="state-retry" onClick={onRetry}>
          <RotateCw size={15} aria-hidden />
          Try again
        </button>
      )}
    </div>
  );
}

/** Layout-matched skeleton so nothing jumps when the real data lands. */
export function LoadingState() {
  return (
    <div className="skeleton-wrap" aria-busy="true" aria-live="polite">
      <span className="visually-hidden">Loading forecast…</span>
      <div className="card sk sk-hero" />
      <div className="sk-grid">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="card sk sk-tile" />
        ))}
      </div>
      <div className="card sk sk-chart" />
      <div className="card sk sk-days" />
    </div>
  );
}
