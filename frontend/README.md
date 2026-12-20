# PyroScope web client

React + MapLibre GL JS client for the PyroScope API. No map token is needed: the basemap is the free CARTO Dark Matter style.

## Run
```bash
# terminal 1 – backend (repository root, venv active)
uvicorn src.api.app:app --reload --port 8000

# terminal 2 – frontend
cd frontend
npm install
npm run dev          # open the printed URL, usually http://127.0.0.1:5173
```
Vite forwards `/api` to `http://127.0.0.1:8000` (see `vite.config.js`).

## Pages
| Page | Content | API |
|---|---|---|
| Map | KPI tiles, clustered events or raw points, event outlines, filters (dates, sensor, region, priority, hide persistent hotspots), event drawer with daily activity | `/stats/summary`, `/events`, `/detections`, `/events/{id}` |
| Events | Sortable table, export to CSV/GeoJSON, click a row to open it on the map | `/events`, `/export/events.*` |
| Analytics | Detections / events / FRP per day, week or month by sensor; region ranking | `/stats/timeseries`, `/stats/regions` |
| Methodology | Pipeline, data-cleaning tables, H1 and H2 results, sensitivity grid | `/evaluation` |

The top bar switches datasets (2025 archive / live) and the **Refresh from NASA** button calls `POST /api/v1/refresh` (requires `FIRMS_MAP_KEY` in the backend `.env`).
