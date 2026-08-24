import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, ArrowUp, ArrowDown } from 'lucide-react';
import WeatherIcon from './WeatherIcon';
import { conditionHeadline } from '../lib/conditions';
import { formatDayName, formatDate, localClock, round, tempUnit } from '../lib/format';
import './CurrentPanel.css';

export default function CurrentPanel({ data, days }) {
  const { current, place, units } = data;
  const tz = current.timezone;
  const w = current.weather[0];
  const today = days[0];

  const clock = useTickingClock(tz);

  return (
    <motion.section
      className="now card"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 0.61, 0.36, 1] }}
    >
      <header className="now-head">
        <div>
          <h1 className="now-place">
            <MapPin size={16} aria-hidden />
            {place.name}
            {place.state ? <span className="now-region">{place.state}</span> : null}
            <span className="now-country">{place.country}</span>
          </h1>
          <p className="now-when">
            {formatDayName(current.dt, tz)}, {formatDate(current.dt, tz)}
            <span className="now-dot">·</span>
            <span className="tnum">{clock} local</span>
          </p>
        </div>
      </header>

      <div className="now-body">
        <div className="now-reading">
          <p className="now-temp tnum">
            {round(current.main.temp)}
            <span className="now-unit">{tempUnit(units)}</span>
          </p>
          <p className="now-condition">{conditionHeadline(w.id, w.description)}</p>
          <p className="now-feels">
            Feels like <strong className="tnum">{round(current.main.feels_like)}°</strong>
          </p>
        </div>

        <div className="now-visual">
          <WeatherIcon id={w.id} icon={w.icon} size={132} />
        </div>
      </div>

      {today && (
        <footer className="now-range">
          <span className="now-range-item">
            <ArrowUp size={14} aria-hidden style={{ color: 'var(--warm)' }} />
            High <strong className="tnum">{round(today.max)}°</strong>
          </span>
          <span className="now-range-item">
            <ArrowDown size={14} aria-hidden style={{ color: 'var(--cool)' }} />
            Low <strong className="tnum">{round(today.min)}°</strong>
          </span>
          {today.pop > 0 && (
            <span className="now-range-item now-range-pop">
              <strong className="tnum">{today.pop}%</strong> chance of rain today
            </span>
          )}
        </footer>
      )}
    </motion.section>
  );
}

/** The header clock is the city's, not the browser's, and it should tick. */
function useTickingClock(tz) {
  const [time, setTime] = useState(() => localClock(tz));
  useEffect(() => {
    setTime(localClock(tz));
    const id = setInterval(() => setTime(localClock(tz)), 10000);
    return () => clearInterval(id);
  }, [tz]);
  return time;
}
