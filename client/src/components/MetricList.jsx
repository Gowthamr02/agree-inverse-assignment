import { useState } from 'react';
import TimeTabs from './TimeTabs.jsx';

/**
 * Reusable titled card used by both "Plant Parameters" and "Environment
 * Factors". Each row shows the metric label, its current value, and a trend
 * arrow with a signed % delta vs the previous reading.
 */
export default function MetricList({ title, metrics }) {
  const [tab, setTab] = useState('Today');

  return (
    <section className="rounded-2xl bg-white p-4 shadow">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-base font-semibold text-gray-800">{title}</h2>
      </div>
      <div className="mb-3">
        <TimeTabs active={tab} onChange={setTab} />
      </div>

      <ul className="divide-y divide-gray-100">
        {metrics.map((m) => (
          <MetricRow key={m.key} metric={m} />
        ))}
      </ul>
    </section>
  );
}

function formatValue(m) {
  // Whole numbers for ppm/percentages, 2 dp for small derived values (VPD, ET).
  const dp = Math.abs(m.value) < 10 && m.unit !== '%' && m.unit !== 'ppm' ? 2 : m.unit === '%' || m.unit === 'ppm' ? 0 : 1;
  return `${m.value.toFixed(dp)}${m.unit === '%' ? '%' : ` ${m.unit}`}`;
}

function MetricRow({ metric }) {
  const { label, delta, direction } = metric;
  const up = direction === 'up';
  const down = direction === 'down';
  const color = up ? 'text-up' : down ? 'text-down' : 'text-gray-400';
  const arrow = up ? '▲' : down ? '▼' : '■';
  const sign = delta > 0 ? '+' : '';

  return (
    <li className="flex items-center justify-between py-3">
      <div>
        <p className="text-sm font-medium text-gray-800">{label}</p>
        <p className="text-xs text-gray-400">{formatValue(metric)}</p>
      </div>
      <div className={`flex items-center gap-1 text-sm font-semibold ${color}`}>
        <span aria-hidden>{arrow}</span>
        <span>
          {sign}
          {delta.toFixed(0)}%
        </span>
      </div>
    </li>
  );
}
