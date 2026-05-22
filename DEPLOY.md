# Deploy Steven Seagul online

Multiplayer needs a **WebSocket server** that stays running. Vercel is great for the website, but **not** for the game server by itself ([Vercel docs](https://vercel.com/kb/guide/do-vercel-serverless-functions-support-websocket-connections)).

## Option A — Vercel + game server (if you already use Vercel)

**1. Game server** (free, ~5 min) on [Render](https://render.com):

- New → **Web Service** → connect this repo  
- **Build:** `npm install && npm run build`  
- **Start:** `npm run start`  
- Copy your Render URL, e.g. `https://steven-seagul-xxxx.onrender.com`

**2. Frontend** on Vercel:

- Import the same repo in [vercel.com](https://vercel.com)  
- Add environment variable:

  | Name | Value |
  |------|--------|
  | `VITE_GAME_SERVER` | `wss://steven-seagul-xxxx.onrender.com` |

  (Use your real Render URL; `https` → `wss` is fine — the app adds `/ws`.)

- Deploy. Share your **Vercel** link with friends.

Everyone opens the Vercel URL; the browser connects to Render for multiplayer.

---

## Option B — Everything on Render (simplest, one link)

## One-click (Render Blueprint)

1. Push this folder to GitHub (see below).
2. Go to [dashboard.render.com](https://dashboard.render.com) → **New** → **Blueprint**.
3. Connect the repo — Render reads `render.yaml` automatically.
4. After deploy (~2 min), open the URL Render gives you (e.g. `https://steven-seagul.onrender.com`).
5. Share that link with friends — everyone uses the same URL.

## Push to GitHub (if needed)

```bash
cd steven-seagul
git init
git add .
git commit -m "Steven Seagul multiplayer game"
gh repo create steven-seagul --public --source=. --push
```

## Local production test

```bash
npm run build
NODE_ENV=production PORT=8080 npm start
# Open http://localhost:8080
```

## Environment

| Variable | Default | Notes |
|----------|---------|--------|
| `PORT` | `3847` | Set automatically on Render |
| `NODE_ENV` | — | Set to `production` in `render.yaml` |
