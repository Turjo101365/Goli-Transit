<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/brand/banner-dark.svg">
  <img alt="EZZ GO: Leave on time in Dhaka — with honest p50 / p90 estimates." src="docs/brand/banner-light.svg" width="100%">
</picture>

<p align="center"><b lang="bn">ঢাকায় ঠিক সময়ে রওনা দিন</b><br><sub>"Leave on time in Dhaka"</sub></p>

**A multi-modal transit planner and departure-time advisor for Dhaka commuters (Goli-Transit).** EZZ GO combines the MRT-6 metro, buses, CNGs, rickshaws and walking, gives every time estimate as a p50 / p90 pair, and only reports what it observed — in Bangla and English.

![Node.js: Express](https://img.shields.io/badge/Node.js-Express-1F1214?logo=nodedotjs) ![React: Vite](https://img.shields.io/badge/React-Vite-1F1214?logo=react) ![Leaflet: maps](https://img.shields.io/badge/Leaflet-maps-1F1214?logo=leaflet) ![MySQL: + Redis](https://img.shields.io/badge/MySQL-%2B%20Redis-1F1214?logo=mysql)

|  |  |
| --- | --- |
| **Live app** | <https://frontend-nine-ashen-17.vercel.app> |
| **Repository** | https://github.com/Turjo101365/goli-transit |

<p align="center">
  <img src="docs/screens/overview.webp" width="1200" alt="EZZ GO home page in Bangla with the metro, live disruptions and route options">
</p>

**Contents:** [In 30 seconds](#in-30-seconds) · [How it works](#how-it-works) · [What's inside](#whats-inside) · [Screenshots](#screenshots) · [Tech stack](#tech-stack) · [Quick start](#quick-start) · [Project structure](#project-structure) · [Limitations](#limitations) · [Team](#team) · [Full documentation](docs/DOCUMENTATION.md)

## In 30 seconds

- **The problem.** Dhaka trips are unpredictable; an average ETA hides the risk of being very late.
- **What we built.** Multi-modal route options with real MRT-6 stations and fares, BRTA bus and CNG fare formulas and OSRM road distances.
- **How it decides.** Departure time is chosen against p90, not p50; anomalies are measured against each corridor’s own baseline. No machine learning yet.
- **Where it stands.** Live. A real Dhaka bus route / stop graph is still missing and is not invented.

## How it works

```mermaid
flowchart LR
  U["Trip request"] --> R["Route options<br/>metro · bus · CNG · rickshaw · walk"]
  R --> E["Estimates<br/>p50 and p90"]
  E --> D["Departure advice<br/>chosen against p90"]
  L["Live observations"] --> A["Anomaly check<br/>corridor baseline · CUSUM"]
  A --> D
```

## What's inside

| For | What they get |
| --- | --- |
| Commuters | Multi-modal routes (MRT-6, bus, CNG, rickshaw, walk) with p50 / p90 times and fares, saved routes, favourite stops, trip history and a guest mode |
| Transit admins | Command center: stations and network edges, live disruption broadcasts, crowdsourced incident review, fare rules and audit logs |
| Everyone | Leaflet maps, a 3D corridor view (Three.js), Bangla ⇄ English and light ⇄ dark |

## Screenshots

Every page, one picture each. Captured from the live site.

<table>
<tr><td width="50%" valign="top"><img src="docs/screens/pages/home.webp" alt="Home (Bangla)"><br><sub><b>Home (Bangla)</b></sub></td><td width="50%" valign="top"><img src="docs/screens/pages/map.webp" alt="Route map"><br><sub><b>Route map</b></sub></td></tr>
<tr><td width="50%" valign="top"><img src="docs/screens/pages/live.webp" alt="Live disruptions"><br><sub><b>Live disruptions</b></sub></td><td width="50%" valign="top"><img src="docs/screens/pages/belt.webp" alt="Metro belt"><br><sub><b>Metro belt</b></sub></td></tr>
<tr><td width="50%" valign="top"><img src="docs/screens/pages/login.webp" alt="Login"><br><sub><b>Login</b></sub></td></tr>
</table>

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, Vite 5, React Router 7, Leaflet / React Leaflet, Three.js, Capacitor (Android / iOS shells) |
| Backend | Node.js (ES modules), Express, Zod validation, JWT + bcrypt, Google OAuth, Nodemailer, Winston |
| Data | MySQL 8 (SQL migrations), Redis cache with in-memory fallback |
| Hosting | Vercel (frontend and API config included) |

## Quick start

```bash
# backend: needs MySQL 8 (Redis optional)
cd backend
npm install
cp .env.example .env   # set DB_* and JWT_SECRET
npm run migrate
npm run dev            # http://localhost:8080

# frontend, in a second terminal
cd frontend
npm install
npm run dev            # http://localhost:5173
```

Backend tests: `cd backend && npm test`.

## Project structure

```text
backend/
├── migrations/          SQL migrations (users, network, metro stations, incidents, …)
├── src/core/            graph routing: Dijkstra, A*, multi-modal graph
├── src/services/        fares, dynamic routes, journeys, mail, admin
├── src/controllers/     HTTP handlers; routes/ defines the endpoints
├── src/repositories/    MySQL queries; cache/ Redis + in-memory
└── tests/               unit and integration tests
frontend/
├── src/pages/           route planner, admin dashboard, profile, login
├── src/components/      map, hero, 3D belt, live journey
└── src/state/           language, theme and trip contexts
```

## Limitations

- No real Dhaka bus route / stop data yet; bus legs use real road distance and fare formulas only.
- Alerts are deliberately conservative (minimum 12-minute saving, 10-minute cooldown).

## Team

| Name | Role | GitHub |
| --- | --- | --- |
| Tanmoy Chowdhury Turjo | Lead developer | [@Turjo101365](https://github.com/Turjo101365) |

## Licence

No licence file has been added yet; all rights reserved by the authors until one is.

## Acknowledgements

Metro stations and fares follow Dhaka MRT Line 6; road distances come from OSRM.

---

<p align="center"><sub>Part of <a href="https://github.com/Turjo101365">Tanmoy Chowdhury Turjo</a>’s portfolio · <a href="https://turjo-portfolio.onrender.com">turjo-portfolio.onrender.com</a></sub></p>
