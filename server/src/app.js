import express from 'express';
import cors from 'cors';

import authRoutes from './routes/auth.routes.js';
import deviceRoutes from './routes/device.routes.js';
import dataRoutes from './routes/data.routes.js';

/**
 * Builds the Express app (no listening here — server.js owns the lifecycle).
 * Separating app construction from process startup keeps it testable.
 */
export function createApp() {
  const app = express();

  // Allow the deployed frontend (and localhost during dev) to call the API.
  const origins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim());
  app.use(cors({ origin: origins, credentials: true }));
  app.use(express.json());

  // Health check — handy for Render/Railway uptime pings.
  app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

  app.use('/api/auth', authRoutes);
  app.use('/api/devices', deviceRoutes);
  app.use('/api/data', dataRoutes);

  // 404 + centralized error handler.
  app.use((req, res) => res.status(404).json({ message: 'Not found' }));
  app.use((err, req, res, _next) => {
    console.error('[error]', err);
    res.status(500).json({ message: 'Internal server error' });
  });

  return app;
}
