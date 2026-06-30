import { Device } from '../models/Device.js';
import { Reading } from '../models/Reading.js';
import { nextReading } from '../utils/generateReading.js';

/**
 * Background job: every GENERATE_INTERVAL_MS, append one new reading per
 * device. Each new reading walks from that device's previous reading so the
 * series is continuous. Returns a stop() function for clean shutdown/tests.
 */
export function startDataGenerator({ intervalMs = 5000 } = {}) {
  // Per-device message counter, kept in memory.
  const counters = new Map();

  async function tick() {
    try {
      const devices = await Device.find().lean();
      for (const device of devices) {
        const prev = await Reading.findOne({ DId: device.deviceId })
          .sort({ createdAt: -1 })
          .lean();

        const msgIndex = (counters.get(device.deviceId) ?? 0) + 1;
        counters.set(device.deviceId, msgIndex);

        const doc = nextReading({
          FId: device.farmId,
          BId: `batch-${device.deviceId}`,
          DId: device.deviceId,
          UId: '51',
          msgIndex,
          prev,
        });

        await Reading.create(doc);
      }
    } catch (err) {
      console.error('[generator] tick failed:', err.message);
    }
  }

  // Fire once immediately so the dashboard has data right away, then on interval.
  tick();
  const handle = setInterval(tick, intervalMs);
  console.log(`[generator] running every ${intervalMs}ms`);

  return () => clearInterval(handle);
}
