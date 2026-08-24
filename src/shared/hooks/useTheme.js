import { useEffect } from 'react';
import { useLocalStorage } from './useLocalStorage';

/**
 * Three states: 'light', 'dark', or 'system'. Only an explicit choice stamps
 * data-theme on the root; 'system' leaves it off so prefers-color-scheme wins.
 */
export function useTheme() {
  const [theme, setTheme] = useLocalStorage('weather:theme', 'system');

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'system') root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', theme);
  }, [theme]);

  const cycle = () => setTheme(theme === 'dark' ? 'light' : 'dark');
  return { theme, setTheme, cycle };
}
