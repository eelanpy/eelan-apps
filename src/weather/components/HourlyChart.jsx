import { useState } from 'react';
import {
  Area, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { Clock3, Droplets } from 'lucide-react';
import WeatherIcon from './WeatherIcon';
import { formatHour, round, tempUnit, titleCase } from '../lib/format';
import './HourlyChart.css';

/**
 * One series (temperature) over time, so no legend — the title names it.
 * Condition icons sit on each point as a second, non-color encoding, and the
 * crosshair tooltip carries the numbers instead of labelling every point.
 */
export default function HourlyChart({ hours, units }) {
  const [table, setTable] = useState(false);

  const rows = hours.map((h) => ({
    ...h,
    label: formatHour(h.dt, h.tz),
    value: Math.round(h.temp * 10) / 10,
  }));

  const temps = rows.map((r) => r.value);
  const pad = Math.max(2, (Math.max(...temps) - Math.min(...temps)) * 0.35);
  const domain = [Math.floor(Math.min(...temps) - pad), Math.ceil(Math.max(...temps) + pad)];

  return (
    <section className="hourly card">
      <header className="hourly-head">
        <h2 className="card-title">
          <Clock3 size={13} aria-hidden />
          Temperature · next 30 hours
        </h2>
        <button className="hourly-toggle" onClick={() => setTable((t) => !t)}>
          {table ? 'Show chart' : 'Show table'}
        </button>
      </header>

      {table ? (
        <HourTable rows={rows} units={units} />
      ) : (
        <div className="hourly-plot">
          <ResponsiveContainer width="100%" height={230}>
            <ComposedChart data={rows} margin={{ top: 44, right: 16, bottom: 4, left: 8 }}>
              <defs>
                <linearGradient id="tempFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--series-1)" stopOpacity="0.26" />
                  <stop offset="100%" stopColor="var(--series-1)" stopOpacity="0.02" />
                </linearGradient>
              </defs>

              <CartesianGrid stroke="var(--grid)" strokeDasharray="0" vertical={false} />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tick={{ fill: 'var(--text-3)', fontSize: 11 }}
                dy={6}
                interval="preserveStartEnd"
                minTickGap={12}
              />
              <YAxis
                domain={domain}
                width={34}
                tickLine={false}
                axisLine={false}
                tick={{ fill: 'var(--text-3)', fontSize: 11 }}
                tickFormatter={(v) => `${Math.round(v)}°`}
              />
              <Tooltip
                cursor={{ stroke: 'var(--border-strong)', strokeWidth: 1 }}
                content={<HourTooltip units={units} />}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke="none"
                fill="url(#tempFill)"
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="value"
                stroke="var(--series-1)"
                strokeWidth={2}
                dot={<ConditionDot />}
                activeDot={{ r: 5, fill: 'var(--series-1)', stroke: 'var(--surface-1)', strokeWidth: 2 }}
                animationDuration={600}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}

/** Each data point wears its own condition icon plus a direct temperature label. */
function ConditionDot({ cx, cy, payload, index }) {
  if (cx == null || cy == null) return null;
  return (
    <g>
      <g transform={`translate(${cx - 13}, ${cy - 42})`}>
        <WeatherIcon id={payload.id} icon={payload.icon} size={26} animate={false} />
      </g>
      {index % 2 === 0 && (
        <text
          x={cx}
          y={cy - 12}
          textAnchor="middle"
          fill="var(--text-2)"
          fontSize="11"
          fontWeight="600"
          className="tnum"
        >
          {round(payload.temp)}°
        </text>
      )}
      <circle cx={cx} cy={cy} r={3} fill="var(--series-1)" stroke="var(--surface-1)" strokeWidth="1.5" />
    </g>
  );
}

function HourTooltip({ active, payload, units }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="hourly-tip">
      <p className="hourly-tip-time">{d.label}</p>
      <p className="hourly-tip-temp tnum">
        {round(d.temp)}{tempUnit(units)}
      </p>
      <p className="hourly-tip-desc">{titleCase(d.description)}</p>
      <p className="hourly-tip-meta">
        Feels <span className="tnum">{round(d.feels)}°</span>
        <span className="hourly-tip-sep">·</span>
        <Droplets size={11} aria-hidden /> <span className="tnum">{d.pop}%</span>
      </p>
    </div>
  );
}

function HourTable({ rows, units }) {
  return (
    <div className="hourly-table-wrap">
      <table className="hourly-table">
        <caption className="visually-hidden">Temperature forecast for the next 30 hours</caption>
        <thead>
          <tr>
            <th scope="col">Time</th>
            <th scope="col">Temp ({tempUnit(units)})</th>
            <th scope="col">Feels</th>
            <th scope="col">Rain</th>
            <th scope="col">Conditions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.dt}>
              <td>{r.label}</td>
              <td className="tnum">{round(r.temp)}°</td>
              <td className="tnum">{round(r.feels)}°</td>
              <td className="tnum">{r.pop}%</td>
              <td>{titleCase(r.description)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
