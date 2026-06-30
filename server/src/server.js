import 'dotenv/config';
import { createApp } from './app.js';
import { connectDB } from './config/db.js';
import { seed } from './seed.js';
import { startDataGenerator } from './jobs/dataGenerator.js';

const PORT = process.env.PORT || 5000;

async function start() {
  await connectDB(process.env.MONGO_URI);

  // Ensure demo user + devices exist before we start generating data.
  await seed();

  // Begin the 5-second reading generator.
  startDataGenerator({
    intervalMs: Number(process.env.GENERATE_INTERVAL_MS) || 5000,
  });

  const app = createApp();
  app.listen(PORT, () => console.log(`[server] listening on :${PORT}`));
}

start().catch((err) => {
  console.error('[server] failed to start:', err);
  process.exit(1);
});
