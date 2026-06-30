import { Reading } from '../models/Reading.js';

/**
 * GET /api/data/latest/:deviceId  (protected)
 * Returns the single most recent reading for a device.
 */
export async function getLatest(req, res) {
  const { deviceId } = req.params;
  const reading = await Reading.findOne({ DId: deviceId })
    .sort({ createdAt: -1 })
    .lean();

  if (!reading) {
    return res.status(404).json({ message: `No readings yet for device ${deviceId}` });
  }
  return res.json({ reading });
}

/**
 * GET /api/data/history/:deviceId?limit=20  (protected)
 * Returns the last N readings (default 20) in chronological order (oldest
 * first) so the frontend can compute trends and rolling min/max easily.
 */
export async function getHistory(req, res) {
  const { deviceId } = req.params;
  const limit = Math.min(Number(req.query.limit) || 20, 100);

  const readings = await Reading.find({ DId: deviceId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();

  return res.json({ readings: readings.reverse() });
}
