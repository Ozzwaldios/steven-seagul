# Steven Seagul

Community PvP on one joystick. Players auto-join as **Steven** (ice cream) or **Seagul** (hungry diver). The arena grows as more players join; teams stay balanced.

## Controls

| Role | Joystick held | Joystick released |
|------|---------------|-------------------|
| **Steven** | Run in stick direction | Abrupt stop |
| **Seagul** | Fly in stick direction | Abrupt dive |

## Scoring

- Seagul **hits** a Steven during a dive → **Seagul +1**
- Seagul **misses** (dive ends with no hit) → **Steven +1** (crash)

High scores are tracked per player and per team.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:5174 — solo play spawns practice bots (min 2 per team). Use multiple tabs for real PvP.

**Controls:** virtual joystick (touch/mouse) or **WASD / arrow keys** on desktop. **Seaguls:** aim with the stick, release to dive at an angle (not straight down).

## Play online with friends

**→ [RENDER_SETUP.md](./RENDER_SETUP.md)** — step-by-step Render deploy (recommended).

Also see [DEPLOY.md](./DEPLOY.md) for Vercel + Render split hosting.

## Architecture

- `server/` — WebSocket game loop, role balancing, physics
- `shared/` — Types, constants, physics (used by server)
- `src/` — Canvas client, virtual joystick, camera follow

Both roles share the same top-down view; camera follows you. Stevens and Seaguls see the same arena with role-specific hints.
