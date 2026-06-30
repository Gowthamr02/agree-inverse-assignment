import { Device } from '../models/Device.js';

/**
 * GET /api/devices  (protected)
 * Returns the list of devices for the farm, sorted by deviceId.
 */
export async function listDevices(req, res) {
  const devices = await Device.find().sort({ deviceId: 1 }).lean();
  return res.json({ devices });
}
