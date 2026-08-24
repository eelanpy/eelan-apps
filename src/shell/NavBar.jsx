import { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Sun, Moon, Layers } from 'lucide-react';
import { APPS } from '../apps.config';
import { useTheme } from '../shared/hooks/useTheme';
import './NavBar.css';

/**
 * Global chrome. The tab list is generated from the app registry, so it grows
 * on its own as apps are added — and the sliding indicator is measured from the
 * active tab rather than hard-coded, so it never needs adjusting either.
 */
export default function NavBar() {
  const { theme, cycle } = useTheme();
  const { pathname } = useLocation();
  const listRef = useRef(null);
  const [pill, setPill] = useState(null);

  // Re-measure on route change, on resize, and once the webfont has settled.
  // The setter bails when nothing moved — without that, an effect that writes
  // state on every render loops forever.
  useEffect(() => {
    const measure = () => {
      const active = listRef.current?.querySelector('.nav-tab.is-active');
      const next = active ? { left: active.offsetLeft, width: active.offsetWidth } : null;
      setPill((prev) =>
        prev?.left === next?.left && prev?.width === next?.width ? prev : next,
      );
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (listRef.current) ro.observe(listRef.current);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [pathname]);

  return (
    <header className="nav">
      <div className="nav-inner">
        <div className="nav-brand">
          <Layers size={18} aria-hidden />
          <span>eelan<span className="nav-brand-dim">.apps</span></span>
        </div>

        <nav className="nav-tabs" aria-label="Apps">
          <div className="nav-list" ref={listRef}>
            {pill && (
              <span
                className="nav-pill"
                aria-hidden
                style={{ transform: `translateX(${pill.left}px)`, width: pill.width }}
              />
            )}
            {APPS.map((app) => (
              <NavLink
                key={app.id}
                to={app.path}
                className={({ isActive }) => `nav-tab ${isActive ? 'is-active' : ''}`}
              >
                <app.icon size={15} aria-hidden />
                <span className="nav-tab-label">{app.name}</span>
              </NavLink>
            ))}
          </div>
        </nav>

        <button
          className="icon-btn"
          onClick={cycle}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
        >
          {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        </button>
      </div>
    </header>
  );
}
