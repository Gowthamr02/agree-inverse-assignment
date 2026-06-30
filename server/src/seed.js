import 'dotenv/config';
import { connectDB } from './config/db.js';
import mongoose from 'mongoose';
import { User } from './models/User.js';
import { Device } from './models/Device.js';
import { Reading } from './models/Reading.js';
import { randomReading } from './utils/generateReading.js';

const FARM_ID = 'farm-agri-inverse-001';

const DEVICES = [
  { deviceId: 'D1', hardware: 'esp8266', farmId: FARM_ID },
  { deviceId: 'D2', hardware: 'esp8266', farmId: FARM_ID },
  { deviceId: 'D3', hardware: 'esp8266', farmId: FARM_ID },
];

/**
 * Idempotent seed: creates the demo user (if missing) and the 3 devices, then
 * gives each device a handful of initial readings so trend math has history.
 * Safe to run repeatedly — it upserts rather than duplicating.
 */
export async function seed() {
  const email = (process.env.DEMO_EMAIL || 'demo@agriinverse.in').toLowerCase();
  const password = process.env.DEMO_PASSWORD || 'Demo@1234';

  // Demo user
  let user = await User.findOne({ email });
  if (!user) {
    user = await User.create({
      email,
      name: 'Demo Farmer',
      passwordHash: await User.hashPassword(password),
    });
    console.log(`[seed] created demo user ${email}`);
  } else {
    console.log(`[seed] demo user ${email} already exists`);
  }

  // Devices
  for (const d of DEVICES) {
    await Device.updateOne({ deviceId: d.deviceId }, { $setOnInsert: d }, { upsert: true });
  }
  console.log(`[seed] ensured ${DEVICES.length} devices`);

  // Initial readings (only if a device has none yet)
  for (const d of DEVICES) {
    const count = await Reading.countDocuments({ DId: d.deviceId });
    if (count === 0) {
      const docs = Array.from({ length: 5 }, (_, i) =>
        randomReading({
          FId: FARM_ID,
          BId: `batch-${d.deviceId}`,
          DId: d.deviceId,
          UId: user._id.toString(),
          msgIndex: i + 1,
        })
      );
      await Reading.insertMany(docs);
      console.log(`[seed] inserted ${docs.length} initial readings for ${d.deviceId}`);
    }
  }
}

// Allow running directly: `npm run seed`
const isMain = process.argv[1] && process.argv[1].endsWith('seed.js');
if (isMain) {
  connectDB(process.env.MONGO_URI)
    .then(seed)
    .then(() => {
      console.log('[seed] done');
      return mongoose.disconnect();
    })
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[seed] failed:', err);
      process.exit(1);
    });
}
