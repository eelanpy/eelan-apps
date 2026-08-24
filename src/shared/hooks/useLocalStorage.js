import { useCallback, useEffect, useState } from 'react';

/** localStorage-backed state that degrades to plain state in private mode. */
export function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const raw = window.localStorage.getItem(key);
      return raw === null ? initial : JSON.parse(raw);
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* quota or blocked storage — the app still works, it just forgets */
    }
  }, [key, value]);

  return [value, useCallback((v) => setValue(v), [])];
}
