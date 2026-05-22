# Deploy Steven Seagul online

The game needs a host that supports **WebSockets** (multiplayer). Recommended: [Render](https://render.com) (free tier).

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
