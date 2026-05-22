# Render setup — Steven Seagul

Follow these steps in order. Total time: about 10 minutes.

---

## Step 1 — Push code to GitHub

Render deploys from GitHub. In Terminal:

```bash
cd /Users/ext-oskari.hakkinen/steven-seagul
```

Log in to GitHub (one-time):

```bash
gh auth login
```

Choose: **GitHub.com** → **HTTPS** → login in browser.

Create the repo and push:

```bash
gh repo create steven-seagul --public --source=. --remote=origin --push
```

If the repo already exists on GitHub:

```bash
git remote add origin https://github.com/YOUR_USERNAME/steven-seagul.git
git push -u origin main
```

---

## Step 2 — Create Render account

1. Open [https://render.com](https://render.com)
2. Click **Get Started**
3. Sign up with **GitHub** (easiest — same account as Step 1)

---

## Step 3 — Deploy with Blueprint

1. Open [https://dashboard.render.com](https://dashboard.render.com)
2. Click **New +** (top right)
3. Choose **Blueprint**
4. Under **Connect a repository**, find **steven-seagul** and click **Connect**
5. Render reads `render.yaml` and shows one service: **steven-seagul**
6. Review (defaults are fine):
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm run start`
   - **Plan:** Free
7. Click **Apply**

Wait until status is **Live** (green). First deploy often takes 3–6 minutes.

---

## Step 4 — Get your game link

1. On the service page, copy the URL at the top, e.g.  
   `https://steven-seagul.onrender.com`
2. Open it in a browser
3. Enter your name → **Join**
4. Use **Copy** on the lobby screen to invite friends

Everyone uses that one URL.

---

## Step 5 — Verify multiplayer

1. Open the same URL in a **second browser tab** (or on your phone)
2. Join with another name
3. You should see two players — one Steven, one Seagul

Health check (optional):  
`https://YOUR-URL.onrender.com/health` → `{"ok":true,"players":...}`

---

## If Blueprint is not available

Use **Web Service** instead:

| Setting | Value |
|---------|--------|
| **New +** → | Web Service |
| **Repository** | steven-seagul |
| **Name** | steven-seagul |
| **Environment** | Node |
| **Build Command** | `npm install && npm run build` |
| **Start Command** | `npm run start` |
| **Instance type** | Free |

**Environment variable:**

| Key | Value |
|-----|--------|
| `NODE_ENV` | `production` |

Click **Create Web Service**.

---

## Free plan behavior

- App **sleeps** after ~15 min with no visitors
- First load after sleep can take **30–60 seconds** — normal on free tier
- Tell friends to wait and refresh if it looks stuck

---

## Troubleshooting

**Build failed**  
Render → your service → **Logs** → scroll to red errors.  
Locally run: `npm run build` — fix any errors, commit, push; Render redeploys automatically.

**Page loads but “Connecting…” forever**  
- Check **Logs** for crashes  
- Confirm **Start Command** is exactly: `npm run start`

**Deploy didn’t start after push**  
Render → **Settings** → confirm **Auto-Deploy** is On for branch `main`.

---

## Done

Your live game URL is on the Render dashboard. Bookmark it and share with friends.
