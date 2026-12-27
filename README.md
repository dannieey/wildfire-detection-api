# PyroScope: Interactive Wildfire and Thermal Anomaly Early Detection System Using Satellite APIs

PyroScope turns NASA FIRMS MODIS/VIIRS thermal-anomaly detections for Kazakhstan into
spatiotemporally coherent **candidate wildfire events** and presents them through a REST API and an
interactive web map. It cleans the raw feed (removes static/industrial heat sources and low-confidence
detections), groups detections with spatiotemporal DBSCAN (3 km, 2 days), computes event metrics
(area, duration, fire radiative power, priority, status) and lets users explore events, raw points,
statistics and method parameters.

> Research prototype. Outputs are candidate events derived from satellite thermal anomalies, not
> confirmed fires, and the system is not an official emergency alert service.

---

## Problem, target users and expected outcomes

**Problem.** FIRMS distributes each satellite detection as a separate point. For Kazakhstan in 2025 the
feed contained 142,803 records; about a quarter of the raw VIIRS records came from non-vegetation sources
(gas flares, industrial heat), and one large steppe fire produced 1,785 separate points. There is
no lightweight, open tool that turns this feed into understandable fire events for Kazakhstan.

**Target users.** Environmental analysts and researchers; monitoring operators in emergency and forestry
services; students and educators in GIS and remote sensing.

**Expected outcomes.** A reproducible data pipeline, a documented REST API, an interactive web map, and
an evaluation of whether event aggregation improves reliability, temporal coherence and interpretability
compared with raw points. Details: [docs/charter.md](docs/charter.md).

---

## Team, responsibilities and supervisor

| Member | Responsibilities |
|---|---|
| **Danel Li** (SE-2406) | Project coordination and repository; NASA FIRMS data acquisition and cleaning; spatiotemporal clustering and event summaries; statistical evaluation; FastAPI backend, tests and CI; first version of the web client and its API integration; deployment |
| **Ramina Kuzhentayeva** (SE-2406) | Literature review and related-work analysis; UI kit and design system (Figma); further development of the web client (UX, accessibility, responsive layout); usability evaluation and user discussions; user documentation |

**Supervisor:** Shynggys Alshynov

---

## Current status (Capstone, December 2026)

Implemented:
- data pipeline for FIRMS archives (VIIRS NOAA-20, VIIRS Suomi NPP, MODIS) and the FIRMS Area API;
- rule-based cleaning with a data-quality report; spatiotemporal DBSCAN; event summaries;
- evaluation of H1 and H2 and a 12-setting sensitivity analysis on the 2025 dataset;
- FastAPI REST API (14 endpoints, 38 automated tests);
- web client (React + MapLibre GL JS): map, events table, analytics, methodology, live refresh.

Planned in the capstone: CI and deployment, user discussions, usability study (H3), multi-year data,
feasibility study of national Kazakhstani fire-tracking sources. See [docs/charter.md](docs/charter.md).

---

## Technology stack

| Layer | Technology |
|---|---|
| Data source | NASA FIRMS country archives and Area API |
| Processing | Python 3.9+, pandas, NumPy, SciPy, scikit-learn |
| Event detection | Spatiotemporal DBSCAN (haversine ball-tree, sparse neighbourhood graph) |
| Storage | Versioned run folders (CSV, GeoJSON, JSON metadata); PostgreSQL/PostGIS planned for multi-year data |
| Backend | FastAPI, Uvicorn, pytest |
| Frontend | React 18, Vite, MapLibre GL JS (no access token needed) |
| Process | GitHub (feature branches `DIP-N-...`, pull requests, tags), YouTrack Scrum board |

Justification of the choices: [docs/comparative_analysis.md](docs/comparative_analysis.md).

---

## Links and documentation

- Task board (YouTrack): https://wildfire-detection-api.youtrack.cloud/agiles/204-0
- Project charter, scope, MVP and success criteria: [docs/charter.md](docs/charter.md)
- Evidence of relevance: [docs/evidence_of_relevance.md](docs/evidence_of_relevance.md)
- Literature review and analysis table: [docs/literature_review.md](docs/literature_review.md)
- Existing systems and technology comparison: [docs/comparative_analysis.md](docs/comparative_analysis.md)
- Requirements: [docs/requirements_spec.md](docs/requirements_spec.md)
- Backend, data and method: [docs/backend.md](docs/backend.md)
- API contract: [docs/api_contract.md](docs/api_contract.md)
- Results tables: [docs/results/results_tables.md](docs/results/results_tables.md)
- Architecture decisions: [docs/adr](docs/adr); diagrams: [diagrams](diagrams)
- Plan, progress and risks: [docs/pm](docs/pm)
- Verification plan and H3 protocol: [docs/verification_and_risks.md](docs/verification_and_risks.md)
- AI use log: [docs/ai-log.md](docs/ai-log.md)

---

## Setup, execution and testing

### Prerequisites
- Python 3.9+
- Node.js 18+ and npm
- Git

### 1. Backend
```bash
git clone https://github.com/dannieey/wildfire-detection-api.git
cd wildfire-detection-api
python -m venv .venv && source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env        # add FIRMS_MAP_KEY only if you need live data; never commit .env
pytest                      # all tests should pass
```

### 2. Data
Download the 2025 country files for Kazakhstan from https://firms.modaps.eosdis.nasa.gov/country/
into `data/raw/` and run the pipeline (file names and options: [docs/backend.md](docs/backend.md)):
```bash
python -m src.pipeline --name kz_2025 \
  --viirs data/raw/viirs-jpss1_2025_Kazakhstan.csv data/raw/viirs-snpp_2025_Kazakhstan.csv \
  --modis data/raw/modis_2025_Kazakhstan.csv --sensitivity
```

### 3. Run
```bash
uvicorn src.api.app:app --reload --port 8000     # API docs: http://127.0.0.1:8000/docs
cd frontend && npm install && npm run dev         # web client: http://127.0.0.1:5173
```

### 4. Containers and benchmark
```bash
docker compose up --build          # web client http://localhost:8080
python -m scripts.benchmark        # speed check on synthetic data
```

---

## Data attribution
Active-fire data: NASA FIRMS (LANCE). Administrative boundaries: geoBoundaries (CC BY 4.0).
