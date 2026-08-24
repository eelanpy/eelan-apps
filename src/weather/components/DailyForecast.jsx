import { motion } from 'framer-motion';
import { CalendarDays, Droplets } from 'lucide-react';
import WeatherIcon from './WeatherIcon';
import { tempRange } from '../lib/derive';
import { formatDayName, formatDate, round, titleCase } from '../lib/format';
import './DailyForecast.css';

export default function DailyForecast({ days, tz }) {
  const { min, max } = tempRange(days);
  const span = Math.max(max - min, 1);

  return (
    <section className="daily card">
      <h2 className="card-title daily-title">
        <CalendarDays size={13} aria-hidden />
        {days.length}-day outlook
      </h2>

      <ul className="daily-list">
        {days.map((day, i) => (
          <motion.li
            key={day.dt}
            className="daily-row"
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05, duration: 0.3 }}
          >
            <div className="daily-day">
              <span className="daily-name">{i === 0 ? 'Today' : formatDayName(day.dt, tz, true)}</span>
              <span className="daily-date">{formatDate(day.dt, tz)}</span>
            </div>

            <WeatherIcon id={day.id} icon={day.icon} size={34} className="daily-icon" />

            <span className="daily-desc">{titleCase(day.description)}</span>

            <span className={`daily-pop ${day.pop >= 30 ? 'is-likely' : ''}`}>
              {day.pop > 0 ? (
                <>
                  <Droplets size={12} aria-hidden />
                  <span className="tnum">{day.pop}%</span>
                </>
              ) : null}
            </span>

            {/* Every bar sits on the run-wide scale, so widths are comparable. */}
            <span className="daily-scale">
              <span className="tnum daily-min">{round(day.min)}°</span>
              <span className="daily-track">
                <span
                  className="daily-bar"
                  style={{
                    left: `${((day.min - min) / span) * 100}%`,
                    width: `${Math.max(((day.max - day.min) / span) * 100, 6)}%`,
                  }}
                />
              </span>
              <span className="tnum daily-max">{round(day.max)}°</span>
            </span>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}
