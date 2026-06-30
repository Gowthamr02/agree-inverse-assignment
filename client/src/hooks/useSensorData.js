import { useEffect, useRef, useState, useCallback } from 'react';
import { fetchHistory } from '../services/devices.js';
import { buildDashboard } from '../utils/derive.js';

/**
 * Polls the history endpoint for the selected device every `intervalMs` and
 * returns dashboard-ready derived data. Polling (vs websockets) keeps the
 * stack simple and matches the brief's "auto-refresh every 5 seconds".
 *
 * Re-fetch is silent: we don't flip back to the loading state on each tick,
 * so the UI updates in place without flashing.
 */
export function useSensorData(deviceId, intervalMs = 5000) {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const timer = useRef(null);

  const load = useCallback(
    async (silent) => {
      if (!deviceId) return;
      try {
        if (!silent) setLoading(true);
        const history = await fetchHistory(deviceId, 20);
        setDashboard(buildDashboard(history));
        setError(null);
      } catch (err) {
        setError(err.message);
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [deviceId]
  );

  useEffect(() => {
    load(false); // initial load shows spinner
    timer.current = setInterval(() => load(true), intervalMs); // silent refresh
    return () => clearInterval(timer.current);
  }, [load, intervalMs]);

  return { dashboard, loading, error };
}
