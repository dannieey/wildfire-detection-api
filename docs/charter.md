# Project Charter: PyroScope

Capstone Project (CP 2026), 6B06102 Software Engineering. Agreed in Week 1; assessed as part of PA1.

## 1. Identification
| Item | Value |
|---|---|
| Title | PyroScope: Development of an Interactive Wildfire and Thermal Anomaly Early Detection System Using Satellite APIs |
| Type | Team project, research-oriented |
| Team | Danel Li, Ramina Kuzhentayeva (SE-2406) |
| Supervisor | Shynggys Alshynov |
| Study area and data | Kazakhstan; NASA FIRMS MODIS and VIIRS active-fire data |
| Board | https://wildfire-detection-api.youtrack.cloud/agiles/204-0 |

## 2. Problem
NASA FIRMS distributes satellite fire detections as individual hot pixels. For Kazakhstan in 2025 the
feed contained 142,803 records; 23.5% of raw VIIRS records were non-vegetation sources (gas flares,
industrial heat), and one steppe fire produced 2,996 separate points. Existing portals either show raw
points or provide fire-event products only for other regions or with a long delay. There is no
lightweight, open and reproducible tool that retrieves FIRMS data for Kazakhstan, removes non-fire heat
sources, groups detections into spatiotemporally coherent candidate events, and presents them with their
metrics through an API and an interactive map.

## 3. Stakeholders
| Group | Role | Main need |
|---|---|---|
| Environmental analysts and researchers | Primary users | Event-level data (area, duration, FRP), export |
| Monitoring operators (emergency, forestry services) | Primary users | Quick map of current candidate events with priority and status |
| Students and educators in GIS / remote sensing | Secondary users | Transparent rules and parameters |
| Supervisor | Guidance and assessment | Feasible scope, measurable results |
| NASA FIRMS | Data provider | Correct attribution, API used within limits |

## 4. Aim
To design, implement and evaluate an API-driven system that turns NASA FIRMS MODIS/VIIRS detections for
Kazakhstan into spatiotemporally coherent candidate wildfire events and makes them easier to identify and
interpret through a REST API and an interactive web map.

## 5. Objectives
- **O1. Data acquisition:** FIRMS archives for VIIRS NOAA-20, VIIRS Suomi NPP and MODIS, and the Area API for the last 1–5 days.
- **O2. Data cleaning:** at least six documented rules with removed counts reported per rule.
- **O3. Event detection:** spatiotemporal DBSCAN with configurable ε_s and ε_t, event summaries, at least 12 parameter settings tested.
- **O4. Evaluation:** H1 and H2 on the 2025 dataset at α = 0.05; usability evaluation (H3) with at least five participants.
- **O5. Delivery:** REST API with at least 12 documented endpoints and a web client with map, events, analytics and methodology views, including live refresh.
- **O6. Engineering quality:** tests in CI, reproducible deployment, README that lets a new developer run the system in under 30 minutes.

## 6. Research question, hypotheses, baselines, metrics
**Research question.** Does grouping satellite thermal-anomaly detections into spatiotemporal candidate
events, presented through an interactive map, make fires easier to identify and interpret than raw points?

| Hypothesis | Baseline | Metric and test |
|---|---|---|
| H1: clustered VIIRS events are confirmed by MODIS (3 km, ±1 day) more often than isolated detections | Isolated VIIRS detections | Confirmation rate; χ², odds ratio, Cramér's V; null model |
| H2: a temporal constraint gives shorter, coherent events | Spatial-only DBSCAN | Duration; share of events > 7 days; Mann–Whitney U |
| H3: users identify fire events faster and rate usability higher on the event map | Point map (same client) | Task time and correctness (Wilcoxon); SUS |
| Workload (descriptive) | Cleaned VIIRS detections | 1 − (events + isolated) / detections |

## 7. Scope
**In scope:** FIRMS archives and Area API; unified schema and logged cleaning; spatiotemporal clustering
with summaries, priority, status and persistent-hotspot flag; evaluation (H1, H2, sensitivity, H3); REST
API with filters, statistics, export and live refresh; web client (map, events, analytics, methodology);
tests, CI, deployment, documentation; feasibility study of national Kazakhstani fire-tracking sources
(recommended by the Research Methods and Tools instructors).

**Out of scope:** fire-risk prediction; new pixel-level detection algorithms or raw imagery processing;
perimeter and spread modelling; official alerts, dispatch, SMS or push notifications; user accounts and
mobile apps; integration of national sources into the MVP until data access is confirmed.

## 8. Agreed MVP
| Function | Status at PA1 |
|---|---|
| FIRMS 2025 archives (3 sensors) loaded and cleaned with logged rules | Implemented |
| Spatiotemporal clustering, event summaries, persistent-hotspot flag | Implemented |
| Evaluation of H1, H2 and sensitivity | Implemented |
| REST API (events, detections, statistics, evaluation, export, refresh) | Implemented (14 endpoints, 17 tests) |
| Web map with filters and event details; events table; analytics; methodology | Implemented (first version) |
| Live refresh from the FIRMS Area API | Implemented |
| Usability evaluation (H3), ≥ 5 participants | Planned (Weeks 5–7) |
| CI and containerised deployment | Planned (Weeks 3–4) |

## 9. Success criteria
| ID | Criterion | Target | Verification |
|---|---|---|---|
| SC-1 | Data coverage | 3 FIRMS sensors for Kazakhstan 2025; live refresh for 1–5 days | meta.json; demo |
| SC-2 | Cleaning transparency | ≥ 6 rules, removed count per rule and sensor | Data-quality report |
| SC-3 | Workload reduction | ≥ 75% fewer items to review than cleaned VIIRS detections | evaluation.json (now 84.2%) |
| SC-4 | Reliability (H1) | Significantly higher MODIS confirmation for events (p < 0.05), with null model | evaluation.json |
| SC-5 | Temporal coherence (H2) | ≤ 2% of events > 7 days; significant difference from spatial-only (p < 0.05) | evaluation.json (now 0.9%) |
| SC-6 | Performance | Full 2025 pipeline ≤ 5 min on a laptop; p95 API response ≤ 500 ms for events | Timing log; load test |
| SC-7 | Interpretability (H3) | ≥ 5 participants; mean SUS ≥ 68; lower task time on event map | Study protocol and results |
| SC-8 | Engineering quality | ≥ 25 tests passing in CI on every PR; no secrets in the repository | GitHub Actions; secret scan |
| SC-9 | Reproducibility | New developer runs the system from README in ≤ 30 min | Timed walkthrough |
| SC-10 | Process | Every merged PR linked to a YouTrack issue with the same DIP number | Repository and board |

## 10. Responsibilities
| Member | Responsibilities |
|---|---|
| Danel Li | Coordination and repository; data acquisition and cleaning; clustering and event summaries; statistical evaluation; FastAPI backend, tests and CI; first version of the web client and API integration; deployment |
| Ramina Kuzhentayeva | Literature review; UI kit and design system; further web client development (UX, accessibility, responsive layout); usability evaluation and user discussions; user documentation |
| Both | Requirements, architecture decisions, code reviews of each other's PRs, reports and defences |

## 11. Ten-week plan
| Weeks | Work | Owner |
|---|---|---|
| 1–2 | Charter, PA1 report, repository evidence (tag `pa1`) | Both |
| 3–4 | CI, containerised deployment, API performance tests; user discussions start | Danel; Ramina |
| 3–5 | Feasibility study of national Kazakhstani fire-tracking sources | Both |
| 4–6 | Web client improvements from user feedback | Ramina |
| 5–7 | Usability study (H3); multi-year data (2023–2025) | Ramina; Danel |
| 7–8 | PostGIS migration if SC-6 is not met; persistent-hotspot list | Danel |
| 9–10 | Final evaluation against SC-1…SC-10, report, user guide, defence | Both |
