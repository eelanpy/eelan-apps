import { conditionKey } from '../lib/conditions';
import './WeatherIcon.css';

/**
 * Hand-drawn SVG conditions rather than OpenWeather's bitmap icons — they scale
 * to any size, follow the theme, and animate. `size` drives everything; the
 * geometry is authored on a 64x64 grid.
 */
export default function WeatherIcon({ id, icon = '01d', size = 64, animate = true, className = '' }) {
  const { key, night } = conditionKey(id, icon);
  const cls = `wx-icon ${animate ? 'is-animated' : ''} ${className}`;

  return (
    <svg
      className={cls}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      role="img"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="wx-sun" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffd868" />
          <stop offset="100%" stopColor="#f5972c" />
        </linearGradient>
        <linearGradient id="wx-moon" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f2f4fb" />
          <stop offset="100%" stopColor="#c3cbe4" />
        </linearGradient>
        <linearGradient id="wx-cloud" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#c3cede" />
        </linearGradient>
        <linearGradient id="wx-cloud-dark" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stopColor="#c9d2e0" />
          <stop offset="100%" stopColor="#8d9bb0" />
        </linearGradient>
        <linearGradient id="wx-rain" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7fb7ea" />
          <stop offset="100%" stopColor="#4a86c4" />
        </linearGradient>
      </defs>
      {render(key, night)}
    </svg>
  );
}

function render(key, night) {
  switch (key) {
    case 'clear':
      return night ? <Moon /> : <Sun />;
    case 'partly':
      return (
        <>
          {night ? <Moon cx={24} cy={22} r={11} /> : <Sun cx={24} cy={23} r={10} rays={8} />}
          <Cloud y={6} />
        </>
      );
    case 'cloudy':
      return (
        <>
          <Cloud y={-4} scale={0.72} x={12} dark />
          <Cloud y={6} />
        </>
      );
    case 'overcast':
      return (
        <>
          <Cloud y={-6} scale={0.8} x={8} dark />
          <Cloud y={7} />
        </>
      );
    case 'drizzle':
      return (
        <>
          <Cloud y={-2} />
          <Drops count={2} short />
        </>
      );
    case 'rain':
      return (
        <>
          <Cloud y={-2} />
          <Drops count={3} />
        </>
      );
    case 'showers':
      return (
        <>
          <Cloud y={-2} dark />
          <Drops count={4} />
        </>
      );
    case 'snow':
      return (
        <>
          <Cloud y={-2} />
          <Flakes />
        </>
      );
    case 'thunder':
      return (
        <>
          <Cloud y={-4} dark />
          <path className="wx-bolt" d="M34 40 L26 54 L32 54 L28 62 L40 46 L33 46 L38 40 Z" fill="#ffc93c" />
        </>
      );
    case 'mist':
      return <Mist />;
    case 'tornado':
      return <Tornado />;
    default:
      return <Cloud y={2} />;
  }
}

function Sun({ cx = 32, cy = 32, r = 13, rays = 8 }) {
  const spokes = Array.from({ length: rays }, (_, i) => {
    const a = (i * 2 * Math.PI) / rays;
    const inner = r + 4;
    const outer = r + 10;
    return (
      <line
        key={i}
        x1={cx + Math.cos(a) * inner}
        y1={cy + Math.sin(a) * inner}
        x2={cx + Math.cos(a) * outer}
        y2={cy + Math.sin(a) * outer}
        stroke="url(#wx-sun)"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
    );
  });
  return (
    <g className="wx-sun">
      <g className="wx-rays" style={{ transformOrigin: `${cx}px ${cy}px` }}>{spokes}</g>
      <circle cx={cx} cy={cy} r={r} fill="url(#wx-sun)" />
    </g>
  );
}

function Moon({ cx = 32, cy = 30, r = 14 }) {
  return (
    <g className="wx-moon">
      <path
        d={`M${cx + r * 0.35} ${cy - r} a${r} ${r} 0 1 0 ${r * 0.72} ${r * 1.5} a${r * 0.85} ${r * 0.85} 0 1 1 ${-r * 0.72} ${-r * 1.5} Z`}
        fill="url(#wx-moon)"
      />
    </g>
  );
}

function Cloud({ y = 0, x = 0, scale = 1, dark = false }) {
  return (
    <g className="wx-cloud" transform={`translate(${x} ${y}) scale(${scale})`} style={{ transformOrigin: '32px 36px' }}>
      <path
        d="M20 44 a10 10 0 0 1 0.6 -19.9 a13 13 0 0 1 24.6 -2.4 a9.5 9.5 0 0 1 1.8 22.3 Z"
        fill={dark ? 'url(#wx-cloud-dark)' : 'url(#wx-cloud)'}
      />
    </g>
  );
}

function Drops({ count = 3, short = false }) {
  const xs = { 2: [26, 38], 3: [22, 32, 42], 4: [20, 29, 38, 46] }[count] || [32];
  return (
    <g>
      {xs.map((x, i) => (
        <line
          key={x}
          className="wx-drop"
          style={{ animationDelay: `${i * 0.18}s` }}
          x1={x}
          y1="47"
          x2={x - 2}
          y2={short ? 53 : 57}
          stroke="url(#wx-rain)"
          strokeWidth="3"
          strokeLinecap="round"
        />
      ))}
    </g>
  );
}

function Flakes() {
  return (
    <g>
      {[22, 32, 42].map((x, i) => (
        <g key={x} className="wx-flake" style={{ animationDelay: `${i * 0.4}s` }}>
          <circle cx={x} cy="52" r="3" fill="#e8f2ff" />
        </g>
      ))}
    </g>
  );
}

function Mist() {
  return (
    <g stroke="url(#wx-cloud-dark)" strokeWidth="4" strokeLinecap="round">
      {[24, 33, 42].map((y, i) => (
        <line key={y} className="wx-mist" style={{ animationDelay: `${i * 0.5}s` }} x1="14" y1={y} x2="50" y2={y} />
      ))}
    </g>
  );
}

function Tornado() {
  return (
    <g className="wx-tornado" stroke="url(#wx-cloud-dark)" strokeWidth="4" strokeLinecap="round">
      <line x1="14" y1="20" x2="50" y2="20" />
      <line x1="19" y1="30" x2="45" y2="30" />
      <line x1="24" y1="40" x2="40" y2="40" />
      <line x1="29" y1="50" x2="35" y2="50" />
    </g>
  );
}
