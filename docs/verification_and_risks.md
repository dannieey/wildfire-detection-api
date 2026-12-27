# Verification and evaluation plan, supervisor feedback

## 1. Test levels
| Level | What | When |
|---|---|---|
| Unit and service | `tests/test_pipeline.py`, `tests/test_requirements.py` | every pull request |
| HTTP | `tests/test_api.py` | every pull request (CI) |
| Performance | `python -m scripts.benchmark` and `--url` | before each tag |
| Manual | AT-13 to AT-15 in the SRS | before each tag |
| Usability | [evaluation/h3_protocol.md](evaluation/h3_protocol.md) | weeks 5-7 |

## 2. Evaluation protocol
| Aim | Baseline | Metric and test |
|---|---|---|
| H1 | Isolated VIIRS detections | MODIS confirmation within 3 km and 1 day; chi-square, odds ratio, null model |
| H2 | Spatial-only DBSCAN with the same distance | Duration, share over 7 days; one-sided Mann-Whitney U |
| H3 | Raw-point map | Task time, correctness, SUS; Wilcoxon |
| Workload | Cleaned VIIRS points | 1 - (events + isolated) / detections, target >= 75 % |

Parameters stay frozen (3 km, 2 days, 2 points); the 2024 archive is used as unseen data.
Risks: [pm/risk_register.md](pm/risk_register.md).

## 3. Supervisor Feedback & Revisions Log
*This section records feedback received from the project supervisor during preliminary checkpoints and the planned responses.*

- **Feedback 1 (Scope & Objectives):** Ensure the distinction between thermal anomaly detection and machine learning prediction is clearly maintained.
  - **Action Taken:** Refined project scope to focus strictly on API ingestion, spatiotemporal event clustering, and interactive web visualization without expanding into predictive forecasting models.
- **Feedback 2 (Evaluation Rigor):** Define clear criteria for comparing clustered events against raw point feeds.
  - **Action Taken:** Established a comparative verification plan evaluating event-level agreement and reduction in manual review effort (incorporated into the verification plan above).
