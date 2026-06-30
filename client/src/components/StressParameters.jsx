/**
 * "Plant Stress Parameters" — four tiles, each a derived percentage.
 * Color shifts from green (low stress) to red (high stress) for quick scanning.
 */
export default function StressParameters({ stress }) {
  const tiles = [
    { label: 'Water Stress', value: stress.water },
    { label: 'Temperature Stress', value: stress.temperature },
    { label: 'Nutrient Stress', value: stress.nutrient },
    { label: 'Light Stress', value: stress.light },
  ];

  return (
    <section className="rounded-2xl bg-white p-4 shadow">
      <h2 className="mb-3 text-base font-semibold text-gray-800">Plant Stress Parameters</h2>
      <div className="grid grid-cols-2 gap-3">
        {tiles.map((t) => (
          <StressTile key={t.label} {...t} />
        ))}
      </div>
    </section>
  );
}

function stressColor(v) {
  if (v >= 66) return 'text-down';
  if (v >= 33) return 'text-amber-500';
  return 'text-up';
}

function StressTile({ label, value }) {
  const pct = Math.round(value);
  return (
    <div className="rounded-xl bg-surface p-4">
      <p className="text-sm text-gray-600">{label}</p>
      <p className={`mt-2 text-2xl font-bold ${stressColor(pct)}`}>{pct}%</p>
      <div className="mt-2 h-1.5 w-full rounded-full bg-gray-200">
        <div
          className="h-full rounded-full bg-current opacity-70"
          style={{ width: `${Math.min(100, pct)}%` }}
        />
      </div>
    </div>
  );
}
