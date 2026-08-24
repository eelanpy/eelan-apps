import { copyFileSync } from 'node:fs';
import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

/**
 * A GitHub project page is served from https://<user>.github.io/<repo>/, so
 * every asset URL needs that prefix. GITHUB_REPOSITORY is set automatically
 * inside Actions ("owner/repo"), which means neither the repo name nor the
 * base path has to be hard-coded here — locally it stays "/".
 */
const repo = process.env.GITHUB_REPOSITORY?.split('/')[1];
const base = repo ? `/${repo}/` : '/';

/**
 * GitHub Pages has no server-side routing: a hard refresh on /hangman asks for
 * a file that doesn't exist and gets 404.html. Shipping a copy of index.html
 * under that name boots the same SPA, and the router reads the real path and
 * renders the right screen.
 */
function spaFallback() {
  return {
    name: 'spa-fallback-404',
    closeBundle() {
      const dist = resolve(import.meta.dirname, 'dist');
      copyFileSync(resolve(dist, 'index.html'), resolve(dist, '404.html'));
    },
  };
}

export default defineConfig({
  base,
  plugins: [react(), spaFallback()],
});
