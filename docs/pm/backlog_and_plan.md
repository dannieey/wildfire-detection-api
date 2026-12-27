# Product backlog, effort and schedule
Budget: 300 h (150 h per person), notional rate 2000 KZT/h for cost control only.

| ID | Issue | Work item | Requirements | Priority | Danel, h | Ramina, h | Weeks | After |
|---|---|---|---|---|---|---|---|---|
| T1 | DIP-19 | Charter and PA1 | – | Must | 15 | 15 | 1-2 | – |
| T2 | DIP-20 | SRS, architecture, ADRs, plan (PA2) | all | Must | 16 | 14 | 3-4 | T1 |
| T3 | DIP-21 | CI and secret scan | NFR-03, 05 | Must | 10 | 0 | 3-3 | T1 |
| T4 | DIP-22 | Containers | NFR-06 | Should | 10 | 0 | 4-4 | T3 |
| T5 | DIP-23 | Performance tests | NFR-01, 02 | Must | 10 | 0 | 4-4 | T1 |
| T6 | DIP-24 | User discussions (3–5) | FR-13 | Must | 0 | 18 | 3-5 | T1 |
| T7 | DIP-25 | National data-source feasibility | – | Should | 6 | 8 | 3-5 | T1 |
| T8 | DIP-26 | Web client improvements | FR-13, 14 | Must | 0 | 34 | 4-6 | T6 |
| T9 | DIP-27 | Usability study H3 | NFR-07 | Must | 0 | 30 | 5-7 | T4, T8 |
| T10 | DIP-28 | Multi-year data, parameter check | FR-15 | Could | 34 | 0 | 5-7 | T5 |
| T11 | DIP-29 | Storage upgrade if NFR-02 fails; hotspot list | FR-06 | Could | 22 | 0 | 7-8 | T5, T10 |
| T12 | DIP-30 | Final evaluation SC-1…SC-10 | all | Must | 10 | 8 | 9-9 | T9, T10 |
| T13 | DIP-31 | Final report, user guide, defence | – | Must | 13 | 19 | 9-10 | T12 |
| T14 | DIP-32 | Midterm report and demo | – | Must | 4 | 4 | 5-5 | T2 |

Planned value by week (h): W1: 15.0, W2: 30.0, W3: 65.7, W4: 122.7, W5: 174.0, W6: 206.7, W7: 239.0, W8: 250.0, W9: 284.0, W10: 300.0.

## Definition of done
Pull request linked to the DIP issue, reviewed by the other member, CI green, requirement ID and test updated.
