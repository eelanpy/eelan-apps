/**
 * Every timestamp OpenWeather returns is UTC, and every timestamp we show should
 * be in the *searched city's* local time — not the browser's. The trick used
 * throughout: shift the epoch by the city's offset, then read it back with the
 * UTC getters, so "now in Tokyo" renders correctly from a laptop in London.
 */
function shifted(dt, tzOffsetSeconds) {
  return new Date((dt + tzOffsetSeconds) * 1000);
}

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatTime(dt, tz, { hour12 = true } = {}) {
  const d = shifted(dt, tz);
  const h = d.getUTCHours();
  const m = String(d.getUTCMinutes()).padStart(2, '0');
  if (!hour12) return `${String(h).padStart(2, '0')}:${m}`;
  const suffix = h < 12 ? 'am' : 'pm';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${m}${suffix}`;
}

/** Compact axis/strip label — "2pm", "12am". */
export function formatHour(dt, tz) {
  const h = shifted(dt, tz).getUTCHours();
  const suffix = h < 12 ? 'am' : 'pm';
  return `${h % 12 === 0 ? 12 : h % 12}${suffix}`;
}

export function formatDayName(dt, tz, short = false) {
  const name = DAYS[shifted(dt, tz).getUTCDay()];
  return short ? name.slice(0, 3) : name;
}

export function formatDate(dt, tz) {
  const d = shifted(dt, tz);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
}

/** Stable YYYY-MM-DD key in city-local time, for grouping forecast rows into days. */
export function dayKey(dt, tz) {
  const d = shifted(dt, tz);
  return `${d.getUTCFullYear()}-${d.getUTCMonth()}-${d.getUTCDate()}`;
}

/** The city's current wall-clock time, ticking independently of the browser's zone. */
export function localClock(tz, now = Date.now()) {
  return formatTime(Math.floor(now / 1000), tz);
}

export const round = (n) => Math.round(n);

export const tempUnit = (units) => (units === 'metric' ? '°C' : '°F');

/** OpenWeather sends m/s for metric and mph for imperial; km/h reads better. */
export function formatWind(speed, units) {
  return units === 'metric'
    ? { value: Math.round(speed * 3.6), unit: 'km/h' }
    : { value: Math.round(speed), unit: 'mph' };
}

const COMPASS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
export const windDirection = (deg) => COMPASS[Math.round(deg / 22.5) % 16];

export function formatVisibility(metres, units) {
  if (metres == null) return { value: '—', unit: '' };
  return units === 'metric'
    ? { value: (metres / 1000).toFixed(metres >= 10000 ? 0 : 1), unit: 'km' }
    : { value: (metres / 1609.34).toFixed(metres >= 16000 ? 0 : 1), unit: 'mi' };
}

/** Plain-language read on the Beaufort-ish ranges people actually care about. */
export function windDescription(speedKmh) {
  if (speedKmh < 2) return 'Calm';
  if (speedKmh < 12) return 'Light breeze';
  if (speedKmh < 29) return 'Moderate breeze';
  if (speedKmh < 50) return 'Fresh wind';
  if (speedKmh < 75) return 'Strong wind';
  return 'Gale force';
}

export function humidityDescription(h) {
  if (h < 30) return 'Dry air';
  if (h < 60) return 'Comfortable';
  if (h < 80) return 'Humid';
  return 'Very humid';
}

export function pressureDescription(hpa) {
  if (hpa < 1000) return 'Low — unsettled';
  if (hpa > 1022) return 'High — settled';
  return 'Normal';
}

export const titleCase = (s = '') => s.charAt(0).toUpperCase() + s.slice(1);
