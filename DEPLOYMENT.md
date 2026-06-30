# Deployment Guide

You need three free accounts: **GitHub**, **MongoDB Atlas**, and **Render**
(backend) + **Vercel** (frontend). Total time ~20 minutes.

---

## 1. MongoDB Atlas (database)

1. Create a free cluster at https://www.mongodb.com/atlas.
2. **Database Access** → add a user (username + password).
3. **Network Access** → Add IP `0.0.0.0/0` (allow from anywhere) so Render can connect.
4. **Connect → Drivers** → copy the connection string. It looks like:
   `mongodb+srv://<user>:<pass>@cluster0.xxxxx.mongodb.net/agri-inverse?retryWrites=true&w=majority`
   Keep this — it's your `MONGO_URI`.

---

## 2. Push to GitHub

From the project root (`agri-inverse-assignment/`):

```bash
git init
git add .
git commit -m "Agri Inverse dashboard — initial submission"
git branch -M main
git remote add origin https://github.com/<you>/agri-inverse-assignment.git
git push -u origin main
```

Make sure the repo is **public** (Settings → General → Change visibility) — the
brief requires it. Confirm `.env` files are NOT committed (only `.env.example`).

---

## 3. Backend on Render

1. https://render.com → **New → Web Service** → connect your GitHub repo.
2. Settings:
   - **Root Directory:** `server`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
3. **Environment variables** (Environment tab):
   - `MONGO_URI` = your Atlas string
   - `JWT_SECRET` = a long random string
   - `JWT_EXPIRES_IN` = `7d`
   - `CLIENT_ORIGIN` = your Vercel URL (add after step 4, then redeploy)
   - `DEMO_EMAIL` = `demo@agriinverse.in`
   - `DEMO_PASSWORD` = `Demo@1234`
4. Deploy. Note the URL, e.g. `https://agri-inverse.onrender.com`.
   Test it: visiting `/api/health` should return `{"status":"ok"}`.

> Render free tier sleeps after inactivity; the first request after idle takes
> ~30 s to wake. Mention this in your submission note.

---

## 4. Frontend on Vercel

1. https://vercel.com → **Add New → Project** → import the repo.
2. Settings:
   - **Root Directory:** `client`
   - Framework preset: **Vite** (auto-detected)
   - Build command: `npm run build`, Output dir: `dist`
3. **Environment variable:**
   - `VITE_API_BASE_URL` = `https://agri-inverse.onrender.com/api` (your Render URL + `/api`)
4. Deploy. Note the URL, e.g. `https://agri-inverse.vercel.app`.

---

## 5. Wire CORS

Go back to Render → set `CLIENT_ORIGIN` to your Vercel URL (no trailing slash)
and redeploy the backend. Now log in from the Vercel URL with the demo
credentials.

---

## 6. Submission email

Send to **vasanth@agriinverse.in**, subject **`Technical Assignment — <Your Name>`**:

- GitHub repo URL
- Live demo URL (Vercel)
- Login: `demo@agriinverse.in` / `Demo@1234`
- 3–5 line note on assumptions (see README "Assumptions & notes")
