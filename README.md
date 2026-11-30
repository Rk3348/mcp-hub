**# MCP Hub**



Farmer-to-buyer marketplace with crop price discovery, built for the Wispr x Scaler Hackathon (Theme: Strengthening Market Linkages and Price Discovery for Farmers).



\## What it does

\- Farmers register, list crops and manage listings

\- Buyers browse crops and send offers

\- Farmers accept, reject or counter offers; orders and notifications

\- Market price discovery (Agmarknet / data.gov.in when an API key is set)

\- Voice guide for hands-free help



\## Run with Docker (no extra steps)

Prerequisite: Docker Desktop running.



&#x20;   git clone https://github.com/Rk3348/mcp-hub.git

&#x20;   cd mcp-hub

&#x20;   docker compose up --build



Open http://localhost:3000 (health check: http://localhost:3000/api/health).



\## Environment variables (all optional)

| Variable | Purpose |

|---|---|

| JWT\_SECRET | Token signing secret (a demo default is used if unset) |

| DATA\_GOV\_IN\_API\_KEY | Enables live mandi prices from data.gov.in |

| AGMARKNET\_CACHE\_TTL\_MINUTES | Price cache duration (default 60) |

| RAZORPAY\_KEY\_ID / RAZORPAY\_KEY\_SECRET | Optional payment integration |

| DATABASE\_URL | Optional PostgreSQL; not set by default |



The app starts without any keys.



\## Data storage

By default data is held in memory, so users and listings reset when the container restarts. Register a new account after each restart.



\## Tech stack

React + Vite + Tailwind (frontend), Node + Express + TypeScript (backend), optional PostgreSQL, Docker Compose.



\## Known limitations

\- In-memory data by default

\- Without DATA\_GOV\_IN\_API\_KEY, price data is not live (sample/demo data is shown)

\- Some profile and dashboard figures are sample data

\- Voice features depend on browser support



\## Future work

Persistent database by default, more regional languages, real-time notifications.

