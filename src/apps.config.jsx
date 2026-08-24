import { lazy } from 'react';
import { CloudSunRain, SpellCheck2, Target, Clapperboard } from 'lucide-react';

/**
 * The single source of truth for what lives in this project.
 *
 * To add an app: drop a folder under src/, then add one entry here. The nav
 * bar, the routes and the home screen all read from this list — nothing else
 * needs touching. Keep `path` stable once shared, it's the bookmarkable URL.
 */
export const APPS = [
  {
    id: 'weather',
    path: '/weather',
    name: 'Weather',
    tagline: 'Conditions, a 30-hour trend and a five-day outlook for any city.',
    icon: CloudSunRain,
    Component: lazy(() => import('./weather/WeatherApp')),
  },
  {
    id: 'hangman',
    path: '/hangman',
    name: 'Hangman',
    tagline: 'Every word that fits your pattern, plus the best letter to guess next.',
    icon: SpellCheck2,
    Component: lazy(() => import('./hangman/HangmanApp')),
  },
  {
    id: 'guesser',
    path: '/guesser',
    name: 'Guesser',
    tagline: 'Guess the number in as few tries as possible, with the range narrowing as you go.',
    icon: Target,
    Component: lazy(() => import('./number-guesser/NumberGuesserApp')),
  },
  {
    id: 'boxoffice',
    path: '/box-office',
    name: 'Box Office',
    tagline: 'What a film cost against what it made, with a link through to Wikipedia.',
    icon: Clapperboard,
    Component: lazy(() => import('./box-office/BoxOfficeApp')),
  },
];

export const DEFAULT_APP = APPS[0].path;
