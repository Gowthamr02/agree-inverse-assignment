/**
 * Left card: circular "Active Growth Duration" gauge.
 * Right card: NPK absorption bars (Nitrogen / Phosphorous / Potassium).
 * Both use plain SVG/CSS — no chart library needed.
 */
export default function GrowthNpk({ growthDuration, npk }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="flex flex-col items-center justify-center rounded-2xl bg-white p-4 shadow">
        <CircularGauge value={growthDuration} />
        <p className="mt-2 text-center text-sm font-medium text-gray-600">Active Growth Duration</p>
      </div>

      <div className="rounded-2xl bg-white p-4 shadow">
        <p className="mb-3 text-sm font-semibold text-gray-700">Absorption</p>
        <NpkBars npk={npk} />
      </div>
    </div>
  );
}

function CircularGauge({ value }) {
  const pct = Math.max(0, Math.min(100, Math.round(value)));
  const r = 42;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - pct / 100);

  return (
    <svg viewBox="0 0 100 100" className="h-28 w-28 -rotate-90">
      <circle cx="50" cy="50" r={r} fill="none" stroke="#e5efe9" strokeWidth="9" />
      <circle
        cx="50"
        cy="50"
        r={r}
        fill="none"
        stroke="#15604a"
        strokeWidth="9"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={offset}
      />
      <text
        x="50"
        y="50"
        dy="0.35em"
        textAnchor="middle"
        className="rotate-90"
        transform="rotate(90 50 50)"
        fontSize="20"
        fontWeight="700"
        fill="#11221c"
      >
        {pct}%
      </text>
    </svg>
  );
}

function NpkBars({ npk }) {
  const bars = [
    { label: 'Nitrogen', value: npk.nitrogen, color: 'bg-brand' },
    { label: 'Phosphorous', value: npk.phosphorous, color: 'bg-brand-light' },
    { label: 'Potassium', value: npk.potassium, color: 'bg-emerald-300' },
  ];

  return (
    <div className="flex h-32 items-end justify-around gap-3">
      {bars.map((b) => (
        <div key={b.label} className="flex h-full flex-1 flex-col items-center justify-end">
          <span className="mb-1 text-xs font-semibold text-gray-700">{Math.round(b.value)}%</span>
          <div className="flex w-full flex-1 items-end">
            <div
              className={`w-full rounded-t-md ${b.color}`}
              style={{ height: `${Math.max(4, Math.min(100, b.value))}%` }}
            />
          </div>
          <span className="mt-1 text-[10px] text-gray-500">{b.label}</span>
        </div>
      ))}
    </div>
  );
}
