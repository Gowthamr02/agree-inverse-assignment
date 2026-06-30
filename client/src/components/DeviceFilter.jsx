/**
 * Device selector. "All Devices" maps to the first device for live values
 * (the brief's live data is per-device); D1/D2/D3 switch the active device and
 * the whole dashboard re-fetches for that device.
 */
export default function DeviceFilter({ devices, selected, onSelect, onReset }) {
  const options = [{ deviceId: 'ALL', label: 'All Devices' }].concat(
    devices.map((d, i) => ({ deviceId: d.deviceId, label: `Device ${i + 1}` }))
  );

  return (
    <section className="rounded-2xl bg-white p-4 shadow">
      <div className="flex flex-wrap items-center gap-2">
        {options.map((o) => {
          const active = selected === o.deviceId;
          return (
            <button
              key={o.deviceId}
              onClick={() => onSelect(o.deviceId)}
              className={`rounded-full border px-3 py-1 text-sm transition ${
                active
                  ? 'border-brand bg-brand text-white'
                  : 'border-gray-300 text-gray-600 hover:border-brand'
              }`}
            >
              {o.label}
            </button>
          );
        })}
      </div>
      <div className="mt-2 flex items-center justify-between">
        <span className="text-xs text-gray-400">Select device to show</span>
        <button onClick={onReset} className="text-xs font-medium text-brand underline">
          Reset Filter
        </button>
      </div>
    </section>
  );
}
