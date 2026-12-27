# Evidence of Relevance

Evidence comes from three sources: an analysis of the complete NASA FIRMS dataset for Kazakhstan in 2025,
published sources, and feedback from the instructors of the Research Methods and Tools course. End users
have **not yet** been interviewed; the plan is in Section 5. Verified findings are separated from
assumptions in Section 3.

## 1. Domain context
Fires in Kazakhstan are frequent, seasonal and spread over very large areas. The June 2023 fire in the
Semey Ormany reserve (Abai region) burned about 60,000 ha and killed 14 forestry workers, and 609 forest
fires covering 62.7 thousand ha were recorded on state forest land in the 2025 season. Satellite remote
sensing is the only practical country-wide source of daily fire information.

## 2. Analysis of available data (NASA FIRMS, Kazakhstan, 2025)
Reproducible with the project pipeline ([backend.md](backend.md), [results](results/results_tables.md)).

| Sensor | Raw records | Non-vegetation source type removed | Low confidence removed | Remaining |
|---|---|---|---|---|
| VIIRS (NOAA-20 + Suomi NPP) | 127,345 | 29,884 (23.5%) | 6,155 | 91,306 |
| MODIS (Terra + Aqua) | 15,458 | 1,417 (9.2%) | 773 | 13,268 |
| Total | 142,803 | 31,301 | 6,928 | 104,574 (103,853 after the national-border check) |

Findings that shape the design:
- **Volume.** More than 100,000 detections remain after cleaning, with peaks of about 27,000 VIIRS detections in April and 13,000 in October.
- **Contamination.** 23.5% of raw VIIRS records are non-vegetation sources (gas flares, static heat).
- **Redundancy.** One steppe fire in Kostanay region (from 31 August 2025) produced 1,785 VIIRS points; clustering summarises it as one event of about 2,793 km² lasting 134 hours.
- **Persistent sources.** Some locations produce detections on more than 30 days within 2 km; several are industrial sites not flagged as static sources.

## 3. Verified findings and assumptions
| Statement | Status | Evidence or plan |
|---|---|---|
| FIRMS data for Kazakhstan are free and available through archives and the Area API | Verified | Data downloaded; API tested |
| About a quarter of raw VIIRS records are non-vegetation sources | Verified | Table above (23.5%) |
| Grouping strongly reduces the number of items to review | Verified | 90,659 detections → 8,496 events + 5,798 isolated (−84.2%) |
| Fire activity is strongly seasonal | Verified | Monthly results |
| The problem is relevant for Kazakhstan | Verified (expert feedback) | Two Research Methods and Tools instructors (Section 4) |
| Analysts and operators prefer events with area, duration and intensity | Assumption | Literature on event products; to be checked in user discussions and H3 |
| A lightweight web tool is sufficient for target users | Assumption | User discussions (Section 5) |
| National Kazakhstani fire-tracking sources can be connected | Assumption | Feasibility study (Section 4) |
| Users need near-real-time updates | Assumption | User discussions; live refresh already implemented |

## 4. Feedback from course instructors
During the three months of the Research Methods and Tools course and at the final project defence, the
team discussed the project with the two course instructors. This is expert feedback from academic
stakeholders, not interviews with end users.

| Feedback | How it is used |
|---|---|
| The instructors agreed that the problem is relevant for fire monitoring in Kazakhstan | Supports the problem statement |
| They recommended adding a practical part connected with Kazakhstani means of tracking suspected fire locations in Kazakhstan; no specific devices or sources were named | Feasibility study in Weeks 3–5: identify national sources, check data access, report the result; not part of the MVP until access is confirmed |

## 5. Planned user discussions
3–5 discussions with user representatives in Weeks 3–5 (GIS and environmental students and researchers;
a regional emergency or forestry specialist if access is granted). Topics: current practice, problems with
raw FIRMS points, usefulness of event metrics, need for near-real-time data. Anonymised notes will be
stored in `docs/user-research/` and used to update Section 3.
