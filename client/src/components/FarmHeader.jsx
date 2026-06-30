/**
 * Top banner: farm name, active device hardware id, and the static plant /
 * health / phase labels (hardcoded in seed data per the brief).
 */
export default function FarmHeader({ device, onLogout }) {
  const hardware = device?.hardware || 'esp8266';

  return (
    <header className="rounded-2xl bg-gradient-to-r from-brand-dark to-brand p-5 text-white shadow">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-lg font-semibold">{device?.farmName || 'Agri Inverse Farm'}</h1>
        <button
          onClick={onLogout}
          className="rounded-md bg-white/15 px-3 py-1 text-xs font-medium hover:bg-white/25"
        >
          Log out
        </button>
      </div>

      <div className="grid grid-cols-2 gap-y-4">
        <Field label={device?.farmName || 'Agri Inverse farm'}>
          <span className="text-xl font-bold">{hardware}</span>
          <span className="ml-2 rounded bg-white/20 px-1.5 py-0.5 text-xs">{device?.deviceId}</span>
        </Field>
        <Field label="Farm Health">
          <span className="text-xl font-bold">{device?.farmHealth || 'Healthy'}</span>
          <span className="ml-2 rounded-full bg-emerald-400/90 px-2 py-0.5 text-xs text-brand-dark">
            Active
          </span>
        </Field>
        <Field label="Plants">
          <span className="text-xl font-bold">{device?.plantType || 'Cucumber'}</span>
        </Field>
        <Field label="Plant phases">
          <span className="text-xl font-bold">{device?.plantPhase || 'Harvest'}</span>
        </Field>
      </div>
    </header>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-white/60">{label}</p>
      <div className="mt-0.5">{children}</div>
    </div>
  );
}
