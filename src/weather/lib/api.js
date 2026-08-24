const KEY = import.meta.env.VITE_OWM_KEY;
const GEO = 'https://api.openweathermap.org/geo/1.0';
const DATA = 'https://api.openweathermap.org/data/2.5';

class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request(url, signal) {
  if (!KEY) throw new ApiError('No API key configured. Add VITE_OWM_KEY to your .env file.', 0);

  let res;
  try {
    res = await fetch(url, { signal });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new ApiError('Network unreachable. Check your connection.', 0);
  }

  if (!res.ok) {
    if (res.status === 401) throw new ApiError('API key was rejected by OpenWeather.', 401);
    if (res.status === 404) throw new ApiError('No weather data for that location.', 404);
    if (res.status === 429) throw new ApiError('Too many requests — wait a moment and retry.', 429);
    throw new ApiError(`OpenWeather returned ${res.status}.`, res.status);
  }
  return res.json();
}

/** Full-text place lookup, used by the search suggestions. */
export async function searchPlaces(query, signal, limit = 5) {
  const q = query.trim();
  if (!q) return [];
  const url = `${GEO}/direct?q=${encodeURIComponent(q)}&limit=${limit}&appid=${KEY}`;
  const raw = await request(url, signal);
  return raw.map(toPlace).filter(dedupeByLabel());
}

/** Coordinates -> place name, used after the browser hands us a geolocation fix. */
export async function reverseGeocode(lat, lon, signal) {
  const url = `${GEO}/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${KEY}`;
  const raw = await request(url, signal);
  if (!raw.length) return { name: 'Current location', country: '', state: '', lat, lon, label: 'Current location' };
  return toPlace(raw[0]);
}

/**
 * One place -> everything the UI renders. The two 2.5 endpoints are free-tier;
 * One Call 3.0 needs a paid plan, so current + forecast are fetched side by side.
 */
export async function fetchWeather(place, units, signal) {
  const q = `lat=${place.lat}&lon=${place.lon}&units=${units}&appid=${KEY}`;
  const [current, forecast] = await Promise.all([
    request(`${DATA}/weather?${q}`, signal),
    request(`${DATA}/forecast?${q}`, signal),
  ]);
  return { place, current, forecast, units, fetchedAt: Date.now() };
}

function toPlace(r) {
  return {
    name: r.name,
    state: r.state || '',
    country: r.country || '',
    lat: r.lat,
    lon: r.lon,
    label: [r.name, r.state, r.country].filter(Boolean).join(', '),
  };
}

/** OpenWeather happily returns the same city twice at slightly different coords. */
function dedupeByLabel() {
  const seen = new Set();
  return (p) => {
    const k = p.label.toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  };
}
