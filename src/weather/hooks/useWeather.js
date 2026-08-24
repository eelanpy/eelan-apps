import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchWeather, reverseGeocode } from '../lib/api';

/**
 * Owns the whole request lifecycle: one in-flight fetch at a time, aborted on
 * a new selection or on unmount, plus a re-fetch when the unit system changes
 * (the API returns already-converted values, so units are a server-side param).
 */
export function useWeather(units) {
  const [place, setPlace] = useState(null);
  const [data, setData] = useState(null);
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [error, setError] = useState(null);
  const controller = useRef(null);

  const load = useCallback(
    async (nextPlace, nextUnits) => {
      controller.current?.abort();
      const ac = new AbortController();
      controller.current = ac;

      setStatus('loading');
      setError(null);
      try {
        const result = await fetchWeather(nextPlace, nextUnits, ac.signal);
        if (ac.signal.aborted) return;
        setData(result);
        setStatus('success');
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError(err.message);
        setStatus('error');
      }
    },
    [],
  );

  const select = useCallback(
    (nextPlace) => {
      setPlace(nextPlace);
      load(nextPlace, units);
    },
    [load, units],
  );

  /** Browser geolocation -> reverse geocode -> normal load path. */
  const locate = useCallback(async () => {
    if (!navigator.geolocation) {
      setError('This browser does not support location access.');
      setStatus('error');
      return;
    }
    setStatus('loading');
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const found = await reverseGeocode(coords.latitude, coords.longitude);
          setPlace(found);
          load(found, units);
        } catch (err) {
          setError(err.message);
          setStatus('error');
        }
      },
      () => {
        setError('Location permission denied. Search for a city instead.');
        setStatus('error');
      },
      { timeout: 10000, maximumAge: 300000 },
    );
  }, [load, units]);

  const retry = useCallback(() => place && load(place, units), [place, load, units]);

  // Unit switch re-queries rather than converting locally, so every figure
  // (including feels-like and wind) stays consistent with the source.
  const firstRun = useRef(true);
  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    if (place) load(place, units);
  }, [units, place, load]);

  useEffect(() => () => controller.current?.abort(), []);

  return { place, data, status, error, select, locate, retry };
}
