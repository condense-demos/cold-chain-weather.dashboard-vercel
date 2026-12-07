# cold-chain-weather.dashboard-vercel

**Cold-Chain Weather Guard**, the live dashboard for the Condense weather-risk POC. React 19 + Tailwind 4 + Leaflet, with two serverless API routes. Deploys to Vercel.

* Fleet map with the weather overlay, vehicles coloured by risk
* KPI strip: vehicles at risk, cargo value at risk, active alerts, temperature excursions, fleet risk
* Per-vehicle detail: risk gauge and its three components, cargo-temperature chart against the safe range, route progress, correlated hazards, recommended actions
* Driver alerts sent (what the driver was told, and via which channel)
* **Condense pipeline panel**: live transform version, rule-set version, window size, counters. A new release is visible immediately

```
Condense output connector ──POST──►  /api/ingest  ──►  state store  ◄──  /api/state  ◄──poll 2 s──  React UI
```

| Route | Purpose |
|---|---|
| `POST /api/ingest` | Called by the output connector. `Authorization: Bearer $INGEST_TOKEN`; body `{ "records": [...] }` |
| `GET /api/state` | Current state for the UI (vehicles + history, fleet summary, driver alerts, pipeline info) |

## Local development

```bash
npm install
npm run dev        # http://localhost:5173 ; /api/* is served by the same Vite server with an in-memory store
npm test           # reducer tests
```

The default local ingest token is `dev-token`. Run the pipeline from [cold-chain-weather.docs](../cold-chain-weather.docs) and point the output connector at `http://localhost:5173/api/ingest`.
If the connector runs in Docker, start Vite with `npm run dev -- --host 0.0.0.0`.

## Deploy to Vercel

1. Push this repo to GitHub, then **Import** it in Vercel (framework preset: Vite, detected from `vercel.json`).
2. Add a Redis store: **Storage → Marketplace → Upstash Redis**. Serverless functions don't share memory, so production needs a shared store. This sets `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` (or `KV_REST_API_URL` / `KV_REST_API_TOKEN`), both of which are supported.
3. Add the environment variable `INGEST_TOKEN` (a long random string). `/api/ingest` refuses requests if it isn't set.
4. Deploy, then set the Condense output connector's `DASHBOARD_INGEST_URL=https://<project>.vercel.app/api/ingest` and the same `INGEST_TOKEN`.

Optional: set `VITE_MAP_TILE_URL` (and `VITE_MAP_ATTRIBUTION`) to a keyed tile provider such as MapTiler or Stadia for production traffic. The default is OpenStreetMap tiles, which suit demos but not heavy usage.

Test the endpoint:

```bash
curl -X POST https://<project>.vercel.app/api/ingest -H "authorization: Bearer $INGEST_TOKEN" \
  -H "content-type: application/json" -d '{"records":[]}'
```
