import { useEffect, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import SearchBar from './components/SearchBar';
import CurrentPanel from './components/CurrentPanel';
import HourlyChart from './components/HourlyChart';
import DailyForecast from './components/DailyForecast';
import DetailGrid from './components/DetailGrid';
import { EmptyState, ErrorState, LoadingState } from './components/States';
import { useWeather } from './hooks/useWeather';
import { useLocalStorage } from '../shared/hooks/useLocalStorage';
import { useDocumentTitle } from '../shared/hooks/useDocumentTitle';
import { deriveDaily, deriveHourly } from './lib/derive';
import { conditionTint } from './lib/conditions';
import './WeatherApp.css';

const MAX_RECENTS = 5;

export default function WeatherApp() {
  useDocumentTitle('Weather App');
  const [units, setUnits] = useLocalStorage('weather:units', 'metric');
  const [recents, setRecents] = useLocalStorage('weather:recents', []);
  const { place, data, status, error, select, locate, retry } = useWeather(units);

  const choose = (next) => {
    select(next);
    setRecents([next, ...recents.filter((r) => r.label !== next.label)].slice(0, MAX_RECENTS));
  };

  // Restore the last-viewed city so a reload doesn't drop you back to empty.
  useEffect(() => {
    if (!place && recents.length) select(recents[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const derived = useMemo(() => {
    if (!data) return null;
    const tz = data.current.timezone;
    return {
      tz,
      hours: deriveHourly(data.forecast, tz, 10),
      days: deriveDaily(data.forecast, tz).slice(0, 5),
    };
  }, [data]);

  const tint = data ? conditionTint(data.current.weather[0].id, data.current.weather[0].icon) : null;

  return (
    <div className="page">
      {/* Condition-tinted glow only — readable surfaces stay on the neutral tokens. */}
      <div
        className="wx-glow"
        aria-hidden
        style={tint ? { '--tint-a': tint[0], '--tint-b': tint[1] } : undefined}
      />

      <div className="app-tools">
        <div className="app-search">
          <SearchBar
            onSelect={choose}
            onLocate={locate}
            recents={recents}
            onClearRecents={() => setRecents([])}
            busy={status === 'loading'}
          />
        </div>

        <div className="unit-switch" role="group" aria-label="Temperature units">
          {[
            ['metric', '\u00b0C'],
            ['imperial', '\u00b0F'],
          ].map(([key, label]) => (
            <button
              key={key}
              className={units === key ? 'is-on' : ''}
              onClick={() => setUnits(key)}
              aria-pressed={units === key}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <main className="app-main">
        <AnimatePresence mode="wait">
          {status === 'idle' && (
            <motion.div key="idle" exit={{ opacity: 0 }}>
              <EmptyState onSelect={choose} />
            </motion.div>
          )}

          {status === 'loading' && (
            <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <LoadingState />
            </motion.div>
          )}

          {status === 'error' && (
            <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <ErrorState message={error} onRetry={place ? retry : null} />
            </motion.div>
          )}

          {status === 'success' && data && derived && (
            <motion.div
              key={`${data.place.label}-${units}`}
              className="layout"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <CurrentPanel data={data} days={derived.days} />
              <DetailGrid current={data.current} units={units} />
              <HourlyChart hours={derived.hours} units={units} />
              <DailyForecast days={derived.days} tz={derived.tz} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="app-foot">
        Data from <a href="https://openweathermap.org" target="_blank" rel="noreferrer">OpenWeather</a>
        {data && <span> · updated {new Date(data.fetchedAt).toLocaleTimeString()}</span>}
      </footer>
    </div>
  );
}
