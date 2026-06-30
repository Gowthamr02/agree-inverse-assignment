import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../hooks/useAuth.jsx';
import { fetchDevices } from '../services/devices.js';
import { useSensorData } from '../hooks/useSensorData.js';

import FarmHeader from '../components/FarmHeader.jsx';
import GrowthNpk from '../components/GrowthNpk.jsx';
import StressParameters from '../components/StressParameters.jsx';
import DeviceFilter from '../components/DeviceFilter.jsx';
import MetricList from '../components/MetricList.jsx';

export default function Dashboard() {
  const { logout } = useAuth();
  const [devices, setDevices] = useState([]);
  const [selected, setSelected] = useState('ALL'); // ALL | D1 | D2 | D3

  // Load the device list once.
  useEffect(() => {
    fetchDevices()
      .then(setDevices)
      .catch(() => setDevices([]));
  }, []);

  // "All Devices" shows the first device's live feed; otherwise the chosen one.
  const activeDeviceId = useMemo(() => {
    if (selected !== 'ALL') return selected;
    return devices[0]?.deviceId || null;
  }, [selected, devices]);

  const activeDevice = useMemo(
    () => devices.find((d) => d.deviceId === activeDeviceId) || null,
    [devices, activeDeviceId]
  );

  // Live, auto-refreshing derived data for the active device.
  const { dashboard, loading, error } = useSensorData(activeDeviceId, 5000);

  return (
    <div className="mx-auto min-h-screen max-w-md space-y-4 p-3 sm:max-w-lg">
      <FarmHeader device={activeDevice} onLogout={logout} />

      {error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-down">
          Couldn’t load sensor data: {error}
        </p>
      )}

      {loading && !dashboard ? (
        <p className="py-10 text-center text-gray-400">Loading sensor data…</p>
      ) : dashboard ? (
        <>
          <GrowthNpk growthDuration={dashboard.growthDuration} npk={dashboard.npk} />
          <StressParameters stress={dashboard.stress} />
          <DeviceFilter
            devices={devices}
            selected={selected}
            onSelect={setSelected}
            onReset={() => setSelected('ALL')}
          />
          <MetricList title="Plant Parameters" metrics={dashboard.plantParameters} />
          <MetricList title="Environment Factors" metrics={dashboard.environmentFactors} />
        </>
      ) : (
        <p className="py-10 text-center text-gray-400">No data yet.</p>
      )}
    </div>
  );
}
