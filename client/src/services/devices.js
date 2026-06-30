import { apiFetch } from './api.js';

export async function fetchDevices() {
  const data = await apiFetch('/devices');
  return data.devices;
}

export async function fetchHistory(deviceId, limit = 20) {
  const data = await apiFetch(`/data/history/${deviceId}?limit=${limit}`);
  return data.readings; // chronological: oldest -> newest
}
