import { motion } from 'framer-motion';
import { Wind, Droplets, Gauge, Eye, Sunrise, Sunset, Thermometer, CloudSun } from 'lucide-react';
import {
  formatTime, formatVisibility, formatWind, humidityDescription,
  pressureDescription, round, windDescription, windDirection,
} from '../lib/format';
import './DetailGrid.css';

export default function DetailGrid({ current, units }) {
  const tz = current.timezone;
  const wind = formatWind(current.wind.speed, units);
  const windKmh = units === 'metric' ? current.wind.speed * 3.6 : current.wind.speed * 1.609;
  const vis = formatVisibility(current.visibility, units);

  const tiles = [
    {
      icon: Thermometer,
      label: 'Feels like',
      value: round(current.main.feels_like),
      unit: '°',
      note: describeFeels(current.main.feels_like, current.main.temp),
    },
    {
      icon: Wind,
      label: 'Wind',
      value: wind.value,
      unit: ` ${wind.unit}`,
      note: `${windDescription(windKmh)} · from ${windDirection(current.wind.deg)}`,
    },
    {
      icon: Droplets,
      label: 'Humidity',
      value: current.main.humidity,
      unit: '%',
      note: humidityDescription(current.main.humidity),
    },
    {
      icon: Gauge,
      label: 'Pressure',
      value: current.main.pressure,
      unit: ' hPa',
      note: pressureDescription(current.main.pressure),
    },
    {
      icon: Eye,
      label: 'Visibility',
      value: vis.value,
      unit: ` ${vis.unit}`,
      note: current.visibility >= 10000 ? 'Clear line of sight' : 'Reduced',
    },
    {
      icon: CloudSun,
      label: 'Cloud cover',
      value: current.clouds.all,
      unit: '%',
      note: current.clouds.all < 25 ? 'Mostly open sky' : current.clouds.all > 75 ? 'Heavily clouded' : 'Broken cloud',
    },
    {
      icon: Sunrise,
      label: 'Sunrise',
      value: formatTime(current.sys.sunrise, tz),
      note: 'Local time',
    },
    {
      icon: Sunset,
      label: 'Sunset',
      value: formatTime(current.sys.sunset, tz),
      note: daylightLength(current.sys.sunrise, current.sys.sunset),
    },
  ];

  return (
    <section className="details">
      <h2 className="visually-hidden">Current conditions in detail</h2>
      <div className="details-grid">
        {tiles.map((tile, i) => (
          <motion.article
            key={tile.label}
            className="tile card"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.04 * i, duration: 0.3 }}
          >
            <p className="tile-label">
              <tile.icon size={13} aria-hidden />
              {tile.label}
            </p>
            <p className="tile-value tnum">
              {tile.value}
              {tile.unit && <span className="tile-unit">{tile.unit}</span>}
            </p>
            <p className="tile-note">{tile.note}</p>
          </motion.article>
        ))}
      </div>
    </section>
  );
}

function describeFeels(feels, actual) {
  const delta = feels - actual;
  if (delta <= -3) return 'Colder than it looks';
  if (delta >= 3) return 'Warmer than it looks';
  return 'Close to the real temperature';
}

function daylightLength(sunrise, sunset) {
  const mins = Math.round((sunset - sunrise) / 60);
  return `${Math.floor(mins / 60)}h ${mins % 60}m of daylight`;
}
