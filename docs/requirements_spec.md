# Software requirements specification (PA2)
Version for tag `pa2`. Replaces the draft of October 2026. Structure guided by ISO/IEC/IEEE 29148:2018.
Priorities: MoSCoW. Every requirement has an acceptance test (AT) in `tests/` or a manual check below.

## Functional requirements
| ID | The system shall | Priority | Acceptance criterion | Acceptance test |
|---|---|---|---|---|
| FR-01 | Load FIRMS yearly archives (VIIRS, MODIS) into one schema | Must | Sensor is recognised; a file without a required column is rejected | test_sensor_detection_…, test_missing_required_… |
| FR-02 | Harmonise confidence of both sensors | Must | MODIS < 30 low, 30–79 nominal, ≥ 80 high | test_fr02_… |
| FR-03 | Clean data with at least 6 logged rules | Must | Removed count is stored for every rule | test_cleaning_report_counts |
| FR-04 | Group detections with configurable ε_s, ε_t | Must | Same place two months apart gives 2 events; a 6-day chain gives 1 | test_temporal_…, test_fr04_… |
| FR-05 | Summarise events: area, duration, FRP, priority, status | Must | Priority changes at 30 and 100 MW; active ≤ 48 h | test_event_summary, test_fr05_… |
| FR-06 | Flag persistent hotspots | Must | ≥ 30 days within ≤ 2 km is flagged | test_fr06_… |
| FR-07 | Serve events as GeoJSON over REST | Must | Valid FeatureCollection, [lon, lat] order; unknown ID gives 404 | test_events_geojson_…, test_fr07_… |
| FR-08 | Filter by date, sensor, region, bbox, priority, status | Must | Only matching events; invalid value gives 422 | test_fr08_…, test_filters_and_validation |
| FR-09 | Show one event with daily breakdown and detections | Must | Detection count equals the event summary | test_store_event_detail_… |
| FR-10 | Provide statistics and H1/H2 evaluation | Should | Endpoints return totals, series, tests and null model | test_stats_eval_export, test_fr10_… |
| FR-11 | Refresh live data for the last 1–5 days | Must | Starts in background; without key gives 503 | test_refresh_without_key, test_fr11_… |
| FR-12 | Export events as CSV and GeoJSON | Should | File respects the active filters | test_stats_eval_export |
| FR-13 | Web map: events or raw points, filters, event details | Must | UC-1 to UC-3 completed without help | Manual AT-13; H3 study |
| FR-14 | Events table, analytics and methodology pages | Should | Values equal the API response | Manual AT-14 |
| FR-15 | Switch between several yearly datasets | Could | Two years can be selected | Manual AT-15 |

## Non-functional requirements
| ID | Quality | Target | Verification |
|---|---|---|---|
| NFR-01 | Performance | National year processed in ≤ 5 min on a laptop | scripts/benchmark.py |
| NFR-02 | Performance | 95th percentile of the events endpoint ≤ 500 ms | benchmark.py --url |
| NFR-03 | Maintainability | ≥ 25 automated tests pass in CI on every pull request | GitHub Actions |
| NFR-04 | Reliability | FIRMS failure: up to 3 attempts, error shown, archive data stay available | test_fr11_nfr04_… |
| NFR-05 | Security | No secrets in Git; key never appears in errors | Secret scan; test_nfr05_… |
| NFR-06 | Portability | New developer starts the system in ≤ 30 min | Timed walkthrough |
| NFR-07 | Usability | Mean SUS ≥ 68, at least 5 participants | H3 study |
| NFR-08 | Safety, privacy | Outputs labelled “candidate”; no names in study data | Review checklist |

## Manual acceptance checks
- **AT-13 Map.** Switch raw points and clustered events; set dates and priority; open an event; the outline and details appear.
- **AT-14 Pages.** The first row of Events, the monthly totals in Analytics and the H1/H2 values in Methodology equal the API response.
- **AT-15 Datasets.** With two datasets in `data/processed/`, both can be selected and the period changes.

## Out of scope (Won't)
Fire prediction, official alerts, raw imagery processing, user accounts, mobile applications.

## National requirements
- Law of the RK No. 94-V (personal data): consent and anonymous data in user studies.
- Law of the RK No. 188-V (civil protection): the product is not a public warning system.

API details: [api_contract.md](api_contract.md). Backlog: [pm/backlog_and_plan.md](pm/backlog_and_plan.md).
