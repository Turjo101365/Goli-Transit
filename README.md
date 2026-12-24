<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/brand/banner-dark.svg?v=2">
    <img alt="EZZ GO: Leave on time in Dhaka — with honest p50 / p90 estimates." src="docs/brand/banner-light.svg?v=2" width="100%">
  </picture>
</p>

<h1 align="center">EZZ GO (Goli-Transit)</h1>

<p align="center"><b lang="bn">ঢাকায় ঠিক সময়ে রওনা দিন</b><br>Leave on time in Dhaka: a multi-modal transit planner and departure-time advisor with honest p50 / p90 estimates</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-Express-339933?logo=nodedotjs&logoColor=white" alt="Node.js and Express">
  <img src="https://img.shields.io/badge/React-18-20232A?logo=react&logoColor=61DAFB" alt="React 18">
  <img src="https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white" alt="Vite 5">
  <img src="https://img.shields.io/badge/Leaflet-maps-199900?logo=leaflet&logoColor=white" alt="Leaflet maps">
  <img src="https://img.shields.io/badge/MySQL-8-4479A1?logo=mysql&logoColor=white" alt="MySQL 8">
  <img src="https://img.shields.io/badge/Redis-cache-DC382D?logo=redis&logoColor=white" alt="Redis cache">
  <img src="https://img.shields.io/badge/tests-90%20(84%20offline)-2ea44f" alt="90 tests, 84 pass offline">
  <img src="https://img.shields.io/badge/site-live%20on%20Vercel-000000?logo=vercel&logoColor=white" alt="Site live on Vercel">
</p>

<p align="center">Metro, bus, CNG, rickshaw and walking in one planner, in <b>Bangla and English</b>.</p>

| | |
|---|---|
| **Live site** | <https://frontend-nine-ashen-17.vercel.app> |
| **Repository** | <https://github.com/Turjo101365/Goli-Transit> |

<p align="center">
  <img src="docs/screens/overview.webp" width="1200" alt="EZZ GO home page in Bangla with the metro, live disruptions and route options">
</p>

## Contents

- [Overview](#overview)
- [Screenshots](#screenshots)
- [Architecture](#architecture)
- [Request lifecycle](#request-lifecycle)
- [Routing and estimates](#routing-and-estimates)
- [Stuck-in-traffic detection](#stuck-in-traffic-detection)
- [Results](#results)
- [Quick start](#quick-start)
- [Deploy](#deploy)
- [Configuration](#configuration)
- [Reliability](#reliability)
- [Limitations](#limitations)
- [Security and privacy](#security-and-privacy)
- [Credits](#credits)
- [Team](#team)

## Overview

Dhaka trips are unpredictable, and an average ETA hides the risk of being very late. EZZ GO plans a trip across the MRT-6 metro, city buses, CNGs, rickshaws and walking, and gives every time as a pair: **p50** (a typical trip) and **p90** (a bad day). The departure advice is chosen against p90, not p50, so it is planned for a bad day, not an average one.

Two rules hold everywhere: **report only what was observed**, and **compare a corridor with its own baseline**, never with free-flow traffic. There is no machine learning yet; every number comes from fare rules, road distances and recorded observations.

### Key features

- **Multi-modal routes:** metro (real MRT-6 stations and station-to-station fares), bus, CNG, rickshaw and walking, with time, cost and transfers per option.
- **Honest estimates:** every option shows p50 and p90 minutes; the advice to leave is based on p90.
- **Live disruptions:** admins broadcast road closures and jams with an expiry; affected edges get a weight multiplier and routes avoid them.
- **Stuck-in-traffic alerts:** a CUSUM detector compares live speed with the corridor's own weekday baseline and only suggests a reroute that saves at least 12 minutes.
- **Command center:** stations, network edges, anomalies, crowdsourced incidents, fare rules and an audit log.
- **Commuter profile:** saved routes, favourite stops, trip history and a guest mode that can be upgraded to an account.
- **Bilingual and themed:** Bangla and English, light and dark, with a 3D corridor view (Three.js).

### Endpoints

| Method and path | Purpose |
|---|---|
| `GET /health` | Up check, database and graph status |
| `POST /route` | Multi-modal route options with p50 / p90 and fares (signed in) |
| `POST /journey/evaluate` | Check a live trip step; detect being stuck and suggest a reroute |
| `GET /graph/snapshot`, `GET /graph/dynamic-nodes` | Current network graph and recent dynamic nodes |
| `GET /modes`, `GET /condition` | Available modes for a trip; weather condition used by the detector |
| `POST /anomaly` | Report an incident from the app |
| `POST /auth/register`, `/login`, `/guest`, `/google` | Accounts, guest sessions and Google sign-in |
| `POST /auth/forgot-password`, `/send-reset-code`, `/verify-code`, `/reset-password` | Password reset with a 6-digit email code |
| `GET /profile`, `PUT /profile`, `/profile/trips`, `/profile/routes`, `/profile/stops` | Profile, trip history, saved routes, favourite stops |
| `GET /admin/overview`, `/admin/users`, `/admin/guests`, `/admin/trips` | Command-center analytics and users |
| `/admin/nodes`, `/admin/edges` | Create, edit and delete stations and network edges |
| `/admin/anomalies`, `/admin/incidents` | Broadcast and resolve disruptions; review crowdsourced incidents |
| `GET /admin/settings`, `PUT /admin/settings/{key}` | Fare rules and system settings |
| `GET /admin/audit-logs` | Admin audit trail |

Admin routes are also mounted under `/api/admin`.

## Screenshots

Every public page, one picture each, captured from the live site.

<table>
<tr><td width="50%" valign="top"><img src="docs/screens/pages/home.webp" alt="Home (Bangla)"><br><sub><b>Home (Bangla)</b></sub></td><td width="50%" valign="top"><img src="docs/screens/pages/map.webp" alt="Route map"><br><sub><b>Route map</b></sub></td></tr>
<tr><td width="50%" valign="top"><img src="docs/screens/pages/live.webp" alt="Live disruptions"><br><sub><b>Live disruptions</b></sub></td><td width="50%" valign="top"><img src="docs/screens/pages/belt.webp" alt="Metro belt"><br><sub><b>Metro belt</b></sub></td></tr>
<tr><td width="50%" valign="top"><img src="docs/screens/pages/login.webp" alt="Login"><br><sub><b>Login</b></sub></td><td></td></tr>
</table>

## Architecture

```mermaid
flowchart LR
    U["Commuter's browser"] --> W["React site (Vercel)"]
    W -- "HTTPS JSON + JWT" --> A["Express API"]
    A --> RT["Routing core<br/>Dijkstra · A* · multi-modal graph"]
    A --> F["Fare engine<br/>rules from settings"]
    A --> J["Journey service<br/>CUSUM stuck detector"]
    RT --> O["OSRM road distances"]
    A --> C[("Redis cache<br/>in-memory fallback")]
    A --> DB[("MySQL: users, network, observations, incidents, audit")]
    ADM["Admin command center"] --> A
```

| File | Responsibility |
|---|---|
| `backend/src/core/algorithms/` | Dijkstra, A*, metro paths, mode-switch costs, multi-modal routing, preference scoring |
| `backend/src/core/graph-engine/` | Graph, nodes, edges, weight manager (anomaly multipliers) |
| `backend/src/core/stuckDetector.js` | CUSUM stuck-in-traffic detection against a corridor baseline |
| `backend/src/services/` | Routes, route options, fares, journeys, anomalies, OSRM client, weather, mail, admin |
| `backend/src/routes/`, `controllers/` | HTTP routes and handlers |
| `backend/src/middlewares/` | JWT auth, admin role, Zod validation, rate limits, request IDs, errors |
| `backend/src/repositories/` | MySQL queries |
| `backend/src/cache/` | Redis graph and route caches with in-memory fallback |
| `backend/src/jobs/` | Graph refresh and anomaly clean-up jobs |
| `backend/migrations/` | SQL migrations 001–007 (users, network, MRT-6 stations, observations, incidents, profiles) |
| `backend/tests/` | Unit and integration tests (`node --test`) |
| `frontend/src/pages/` | Home, route planner, profile, admin dashboard, auth pages |
| `frontend/src/components/` | Map, hero, 3D belt, live journey |
| `frontend/src/state/` | Language, theme and trip contexts |

## Request lifecycle

Planning a trip:

```mermaid
sequenceDiagram
    participant C as Commuter
    participant W as Site
    participant A as API
    participant R as Routing core
    participant F as Fare engine
    C->>W: Mirpur 10 → Motijheel, leave by 9:00
    W->>A: POST /route (origin, destination, preferences)
    A->>R: build options on the cached graph
    R->>R: metro path, access legs, OSRM road legs
    R-->>A: legs with distance and p50 minutes
    A->>F: fare per leg from the fare rules
    A->>A: p90 = p50 × mode ratio; rank by preference
    A-->>W: options with p50, p90, fare, transfers
    W-->>C: "Leave by 8:12 to arrive on time (p90)"
```

## Routing and estimates

| # | Step | What it does |
|---|---|---|
| 1 | Graph | Stations, stops and road edges from MySQL, cached in Redis (graph TTL 1 h, routes 10 min) |
| 2 | Anomalies | Active disruptions multiply the weight of affected edges until they expire |
| 3 | Paths | Dijkstra / A* over the multi-modal graph with mode-switch costs |
| 4 | Access legs | Metro stations within 3 km; access over 0.9 km is a rickshaw leg, not a walk |
| 5 | Road legs | Real road distances from OSRM |
| 6 | Fares | Bus, CNG and rickshaw: base fare + per-km rate; metro: station-to-station fare; rules editable by admins |
| 7 | p90 | p50 × a per-mode ratio (walk 1.15, metro 1.24, rickshaw 1.3, CNG 1.5, bus 1.65, bike 1.7) |

The per-mode p90 ratios come from the one corridor with measured numbers (Mirpur 10 → Motijheel) and are placeholders until each route has its own history in `corridor_observations`.

## Stuck-in-traffic detection

| Part | Definition |
|---|---|
| Baseline | The corridor's own median and spread for that weekday and 15-minute slot; free-flow only as a fallback when no baseline exists |
| Input | GPS points from the last 5 minutes; points worse than 50 m accuracy are dropped |
| Detector | CUSUM of speed shortfall: slack 3 km/h, threshold 50 (km/h × minutes) |
| Weather | In rain the threshold drops to 60 %, so the alert fires sooner |
| Behaviour | A 90-second signal stop stays under the threshold; a 7-minute crawl crosses it |
| Alert | Only when the reroute saves at least 12 minutes, at most once every 10 minutes |

## Results

Checked on 24 December 2026.

| Check | Command | Result |
|---|---|---|
| Backend tests | `cd backend && npm test` | 90 tests: 84 run offline; the other 6 need a migrated MySQL database (`DB_ENABLED=true`) and skip without one |
| Live site | Open the Vercel URL | Home, map, live disruptions, metro belt and login load |

## Quick start

Backend (needs MySQL 8; Redis is optional):

```bash
cd backend
npm install
cp .env.example .env     # set DB_*, JWT_SECRET
npm run migrate
npm run dev              # http://localhost:8080
npm test
```

Frontend:

```bash
cd frontend
npm install
cp .env.example .env     # VITE_BACKEND_ENDPOINT=http://127.0.0.1:8080
npm run dev              # http://localhost:5173
```

Optional traffic polling from TomTom: `cd backend && npm run poll` (needs `TOMTOM_API_KEY`). The repository also has a `docker-compose.yml` and Capacitor projects for Android and iOS (`npm run cap:sync`).

## Docker images

GitHub Actions (`.github/workflows/docker-publish.yml`) builds two images on every push and pushes them to Docker Hub from `main` and from `v*` tags:

| Image | Dockerfile | Port |
|---|---|---|
| `<dockerhub-user>/goli-transit-backend` | `docker/backend.Dockerfile` | 8080 |
| `<dockerhub-user>/goli-transit-frontend` | `docker/frontend.Dockerfile` (nginx) | 8080 |

```bash
docker run -p 8080:8080 --env-file backend/.env <dockerhub-user>/goli-transit-backend   # needs JWT_SECRET and DATABASE_URL
docker build -f docker/frontend.Dockerfile --build-arg VITE_BACKEND_ENDPOINT=https://your-api -t goli-transit-frontend .
```

Both build from the repository root. The backend refuses to start in production without a real `JWT_SECRET`. The frontend's backend address and Google client ID are compiled in at build time; the published frontend image has neither, so build your own with `--build-arg` for a deployment. `.env` files are kept out of the images.

## Deploy

| Part | Service | Notes |
|---|---|---|
| Site | Vercel | `frontend/vercel.json` sends every path to `index.html`; set `VITE_BACKEND_ENDPOINT` to the API URL |
| API | Render web service `goli-transit-backend` (`render.yaml`) | Root `backend`, `npm install`, `npm start`, health check `/health` |
| Database | MySQL (any host) | `DATABASE_URL` with `DB_SSL=true` on Render |

Render generates `JWT_SECRET`; set `DATABASE_URL`, `FRONTEND_URL`, `APP_URL` and `GOOGLE_CLIENT_ID` in the dashboard. More detail: [docs/DEPLOY_RENDER.md](docs/DEPLOY_RENDER.md) and [docs/CONNECT_VERCEL_RENDER.md](docs/CONNECT_VERCEL_RENDER.md).

## Configuration

Backend settings come from `backend/.env`; see `backend/.env.example`.

| Var | Default | Meaning |
|---|---|---|
| `PORT`, `HOST` | `8080`, `0.0.0.0` | Listen address |
| `DB_ENABLED`, `DATABASE_URL` or `DB_HOST` / `DB_PORT` / `DB_USER` / `DB_PASSWORD` / `DB_NAME` | — | MySQL connection; pool size `DB_POOL_SIZE` (10) |
| `REDIS_ENABLED`, `REDIS_URL` | `false` | Redis cache; graph TTL 3600 s, route TTL 600 s |
| `JWT_SECRET`, `AUTH_TOKEN_TTL_HOURS` | —, `168` | Session tokens |
| `GOOGLE_CLIENT_ID` | none | Google sign-in; must match the frontend's `VITE_GOOGLE_CLIENT_ID` |
| `RESET_CODE_TTL_MINUTES`, `RESET_CODE_RESEND_COOLDOWN_SECONDS` | `10`, `45` | Password reset codes |
| `FRONTEND_URL`, `APP_URL` | — | Allowed origin and links in emails |
| `MAIL_ENABLED`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD` | `false`, Gmail SMTP | Email for invites and reset codes |
| `TOMTOM_API_KEY` | none | Optional traffic polling |
| `VITE_BACKEND_ENDPOINT`, `VITE_API_TIMEOUT_MS` (frontend) | — | API the site talks to, request timeout |

## Reliability

| Layer | What it does |
|---|---|
| Cache | Redis for graph snapshots and routes; falls back to in-memory when Redis is off |
| Validation | Zod schemas on every request and on route responses; bad input returns a clear error |
| Rate limits | Auth attempts are rate-limited; reset codes have a resend cooldown |
| Jobs | Periodic graph refresh and clean-up of expired anomalies |
| Alerts | Conservative by design: 12-minute minimum saving, 10-minute cooldown, rain-aware threshold |
| Tests | 86 `node --test` tests: routing, fares, mode matrix, stuck detector, auth security, APIs |

## Limitations

- There is no real Dhaka bus route / stop graph yet; bus legs use real road distances and the fare formula only, and none is invented.
- p90 ratios are placeholders from one measured corridor until per-route history exists.
- Alerts are deliberately conservative, so some real delays are not flagged.
- Profile and admin pages need an account, so they are not in the screenshots.

## Security and privacy

- Passwords are hashed with bcrypt; sessions are signed JWTs; admin and moderator routes check the role on the server.
- Commuter and admin sign-in are separate portals; admin actions are written to an audit log with the admin ID, time and IP.
- Location points are used only to check a running journey; inaccurate points are dropped.
- Keys and database credentials live only in environment variables, never in the repository.

## Credits

- Metro stations and fares follow Dhaka MRT Line 6; road distances come from OSRM; optional traffic data from TomTom.
- Open-source packages: React, React Router, Vite, Leaflet, React Leaflet, Three.js, Capacitor; Express, Zod, jsonwebtoken, bcryptjs, Nodemailer, Winston, mysql2, Redis.
- Original full write-up: [docs/DOCUMENTATION.md](docs/DOCUMENTATION.md). Architecture notes: [docs/architecture.md](docs/architecture.md). API: [docs/API.md](docs/API.md).
- License: none yet; all rights reserved by the author until one is added.

## Team

| Name | Role | GitHub |
|---|---|---|
| Tanmoy Chowdhury Turjo | Lead developer | [@Turjo101365](https://github.com/Turjo101365) |

---

<p align="center"><sub>Part of <a href="https://github.com/Turjo101365">Tanmoy Chowdhury Turjo</a>’s portfolio · <a href="https://turjo-portfolio.onrender.com">turjo-portfolio.onrender.com</a></sub></p>
