/**
 * Backend tests that don't require a live database: routing, JWT-protected
 * routes, auth middleware, password hashing, and the reading generator's
 * range/walk behavior. Run with: npm test (from server/).
 *
 * Endpoints that hit MongoDB (login success, devices, data) are exercised
 * end-to-end manually / in deployment; see README.
 */
import assert from 'node:assert';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

process.env.JWT_SECRET = 'test-secret';
process.env.CLIENT_ORIGIN = 'http://localhost:5173';

const { createApp } = await import('../src/app.js');
const { nextReading, randomReading } = await import('../src/utils/generateReading.js');

let n = 0;
const ok = (name, cond) => { assert.ok(cond, name); console.log('ok  ' + name); n++; };

const app = createApp();
const server = app.listen(5098);
const base = 'http://127.0.0.1:5098/api';

ok('health 200', (await fetch(base + '/health')).status === 200);
ok('protected route 401 without token', (await fetch(base + '/devices')).status === 401);
ok('protected route 401 with bad token',
  (await fetch(base + '/devices', { headers: { Authorization: 'Bearer garbage' } })).status === 401);
ok('unknown route 404', (await fetch(base + '/nope')).status === 404);
ok('login 400 on missing fields',
  (await fetch(base + '/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })).status === 400);

const token = jwt.sign({ sub: 'x', email: 'demo@agriinverse.in' }, process.env.JWT_SECRET);
ok('jwt round-trip', jwt.verify(token, process.env.JWT_SECRET).email === 'demo@agriinverse.in');

const hash = await bcrypt.hash('Demo@1234', 10);
ok('bcrypt accepts correct password', await bcrypt.compare('Demo@1234', hash));
ok('bcrypt rejects wrong password', !(await bcrypt.compare('nope', hash)));

const RANGES = { CO2:[400,1200], WS:[0,10], par:[0,2000], CT:[15,45], CH:[20,95], N:[0,200], P:[0,100], K:[0,250], ST:[10,50], SM:[0,100], EC:[0,5], Ph:[4.5,8.5] };
const meta = { FId: 'f', BId: 'b', DId: 'D1', UId: '51' };
let prev = randomReading({ ...meta, msgIndex: 1 });
let inRange = true;
for (let i = 0; i < 500; i++) {
  prev = nextReading({ ...meta, msgIndex: i + 2, prev });
  for (const [k, [lo, hi]] of Object.entries(RANGES)) {
    if (prev[k] < lo || prev[k] > hi) inRange = false;
  }
}
ok('500 walked readings stay within all field ranges', inRange);
ok('reading carries incrementing schema ids', prev.Id === 'M501' && prev.DId === 'D1');

server.close();
console.log(`\nserver: all ${n} assertions passed`);
process.exit(0);
