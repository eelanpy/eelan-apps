import { Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import NavBar from './shell/NavBar';
import { APPS, DEFAULT_APP } from './apps.config';

/**
 * Shell only — every screen comes from the registry in apps.config.jsx.
 * Apps are lazy-loaded, so opening Weather never downloads Hangman's code.
 */
export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <NavBar />
      <div className="nav-body">
        <Suspense fallback={<div className="page" />}>
          <Routes>
            {APPS.map(({ id, path, Component }) => (
              <Route key={id} path={path} element={<Component />} />
            ))}
            <Route path="*" element={<Navigate to={DEFAULT_APP} replace />} />
          </Routes>
        </Suspense>
      </div>
    </BrowserRouter>
  );
}
