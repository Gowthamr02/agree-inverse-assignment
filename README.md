# Agri Inverse — Farm Monitoring Dashboard

A MERN-stack implementation of the Agri Inverse Crop Intelligence Device (CID)
dashboard: a JWT-protected login plus a mobile-first farm dashboard that
auto-refreshes live sensor data every 5 seconds.

- **Frontend:** React 18 + Vite + Tailwind CSS, React Router
- **Backend:** Node.js + Express, JWT auth, bcrypt password hashing
- **Database:** MongoDB (Mongoose)
- **Data source:** a backend job generates a new sensor reading per device every
  5 seconds within the documented field ranges (the brief allows this when the
  Wokwi endpoint isn't pollable over HTTP)

---

## Features

**Login**
- Email + password, JWT issued on success and stored in `localStorage`
- Protected dashboard route; a missing/expired token redirects to `/login`
- Clear error message on bad credentials

**Dashboard** (matches the provided UI reference)
- Farm header — farm name, active device (`esp8266 / D1`), plant type, health, phase
- Active Growth Duration circular gauge + NPK absorption bars
- Four stress tiles — Water / Temperature / Nutrient / Light
- Device filter — All / Device 1 / 2 / 3 (re-fetches all values for the device)
- Plant Parameters and Environment Factors lists with trend arrows + signed deltas
- Auto-refresh every 5 s with no full-page reload

---

## How the data works

The database stores **raw** sensor readings exactly as the schema defines them
(`CO2`, `CT`, `CH`, `N`, `P`, `K`, …). Every value shown on the dashboard is
**derived on the client** in [`client/src/utils/derive.js`](client/src/utils/derive.js),
following the brief's UI Field Mapping table:

| UI element | Formula |
|---|---|
| VPD | `0.6108 × exp(17.27·CT / (CT+237.3)) × (1 − CH/100)` |
| Stomatal Conductance | `(1 − VPD/3) × 100`, clamped 0–100 |
| Nitrogen / Phosphorous / Potassium Absorption | `N/200`, `P/100`, `K/250` (as %) |
| Evapotranspiration | `0.0023 × (CT+17.8) × √(CT_max − CT_min)` over last 10 readings |
| Water Stress | `100 − SM` |
| Temperature Stress | `clamp((ST−20)/20, 0, 1) × 100` |
| Nutrient Stress | `clamp((2−EC)/2, 0, 1) × 100` |
| Light Stress | `clamp((400−par)/400, 0, 1) × 100` |
| Active Growth Duration | average of `SM`, `N%`, `P%`, `K%` |
| Trend / delta | signed % change vs the previous reading |

Keeping derivations out of the database means the stored data stays a faithful
record of the sensor, and the formulas live in one testable place.

---

## Project structure

```
agri-inverse-assignment/
  client/                  # React frontend (Vite)
    src/
      components/          # FarmHeader, GrowthNpk, StressParameters, DeviceFilter, MetricList, TimeTabs, ProtectedRoute
      hooks/               # useAuth (context), useSensorData (polling)
      services/            # api.js (fetch wrapper), auth.js, devices.js
      pages/               # Login.jsx, Dashboard.jsx
      utils/derive.js      # all UI formulas
    .env.example
    vercel.json
  server/                  # Express backend
    src/
      config/db.js
      routes/              # auth / device / data routes
      controllers/         # request handlers
      models/              # User, Device, Reading (Mongoose)
      middleware/          # requireAuth (JWT)
      jobs/                # dataGenerator.js (5s interval)
      utils/               # generateReading.js
      seed.js              # demo user + 3 devices + initial readings
      app.js               # Express app factory
      server.js            # process bootstrap
    .env.example
  README.md
```

---

## API

All routes except `/auth/login` and `/health` require `Authorization: Bearer <token>`.

| Method | Path | Description |
|---|---|---|
| `POST` | `/api/auth/login` | Returns `{ token, user }` for valid credentials |
| `GET`  | `/api/auth/me` | Returns the current user (token check) |
| `GET`  | `/api/devices` | List devices |
| `GET`  | `/api/data/latest/:deviceId` | Most recent reading |
| `GET`  | `/api/data/history/:deviceId?limit=20` | Last N readings (oldest → newest) |
| `GET`  | `/api/health` | Health check |

---

## Run locally

**Prerequisites:** Node 18+, and a MongoDB connection string (local `mongod` or a
free MongoDB Atlas cluster).

### 1. Backend

```bash
cd server
cp .env.example .env        # then edit MONGO_URI and JWT_SECRET
npm install
npm run start               # connects, seeds, starts the 5s generator, listens on :5000
```

The server seeds the demo user and devices automatically on startup. To seed
manually: `npm run seed`.

### 2. Frontend

```bash
cd client
cp .env.example .env        # VITE_API_BASE_URL=http://localhost:5000/api
npm install
npm run dev                 # http://localhost:5173
```

Open http://localhost:5173 and log in.

### Demo credentials

```
email:    demo@agriinverse.in
password: Demo@1234
```

---

## Environment variables

**server/.env**

| Var | Purpose |
|---|---|
| `PORT` | API port (default 5000) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign tokens |
| `JWT_EXPIRES_IN` | Token lifetime (default `7d`) |
| `CLIENT_ORIGIN` | Allowed CORS origin(s), comma-separated |
| `DEMO_EMAIL` / `DEMO_PASSWORD` | Seeded demo login |
| `GENERATE_INTERVAL_MS` | Reading interval (default 5000) |

**client/.env**

| Var | Purpose |
|---|---|
| `VITE_API_BASE_URL` | Base URL of the backend API |

---

## Deployment

See [`DEPLOYMENT.md`](DEPLOYMENT.md) for step-by-step GitHub + Render (backend) +
Vercel (frontend) instructions.

---

## Assumptions & notes

- The Wokwi project URL isn't a JSON HTTP endpoint, so per the brief the backend
  generates readings within the documented ranges. Values "walk" from the
  previous reading so trend deltas are meaningful rather than random noise.
- Week / Month / Year tabs are UI-only as specified; live data is "Today".
- Farm name, plant type, health, and phase are seeded constants.
- "All Devices" shows the first device's live feed; D1–D3 switch the device.
