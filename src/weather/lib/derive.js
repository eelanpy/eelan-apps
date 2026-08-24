import { dayKey } from './format';

/**
 * The free forecast endpoint returns 40 rows on a 3-hour grid. Everything the
 * hourly strip and the day list show is folded out of that one array.
 */
export function deriveHourly(forecast, tz, count = 10) {
  return forecast.list.slice(0, count).map((row) => ({
    dt: row.dt,
    temp: row.main.temp,
    feels: row.main.feels_like,
    pop: Math.round((row.pop ?? 0) * 100),
    id: row.weather[0].id,
    icon: row.weather[0].icon,
    description: row.weather[0].description,
    wind: row.wind.speed,
    tz,
  }));
}

export function deriveDaily(forecast, tz) {
  const buckets = new Map();

  for (const row of forecast.list) {
    const key = dayKey(row.dt, tz);
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(row);
  }

  return [...buckets.values()].map((rows) => {
    const temps = rows.map((r) => r.main.temp);
    return {
      dt: rows[0].dt,
      min: Math.min(...temps),
      max: Math.max(...temps),
      pop: Math.round(Math.max(...rows.map((r) => r.pop ?? 0)) * 100),
      humidity: Math.round(avg(rows.map((r) => r.main.humidity))),
      wind: Math.max(...rows.map((r) => r.wind.speed)),
      ...representative(rows),
    };
  });
}

/**
 * A day's "icon" should describe the day, not 3am. Prefer the row nearest local
 * midday, but let genuinely severe weather anywhere in the day win — a
 * thunderstorm at 6pm matters more than the sunshine at noon.
 */
function representative(rows) {
  const severe = rows.find((r) => r.weather[0].id < 700 && r.weather[0].id >= 200);
  const midday =
    rows.find((r) => r.dt_txt?.includes('12:00:00')) ||
    rows.find((r) => r.dt_txt?.includes('15:00:00')) ||
    rows[Math.floor(rows.length / 2)];
  const pick = severe && severe.weather[0].id < 600 ? severe : midday;
  return {
    id: pick.weather[0].id,
    icon: pick.weather[0].icon.replace('n', 'd'),
    description: pick.weather[0].description,
  };
}

/** Shared min/max across the whole run, so every day's bar sits on one scale. */
export function tempRange(days) {
  return {
    min: Math.min(...days.map((d) => d.min)),
    max: Math.max(...days.map((d) => d.max)),
  };
}

const avg = (arr) => arr.reduce((a, b) => a + b, 0) / arr.length;
