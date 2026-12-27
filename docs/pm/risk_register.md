# Risk register
Exposure = probability x impact, thousand KZT (lost hours x 2000 KZT, or direct cost for R7 and R8).

| ID | Risk | P (PA2) | P (MTR) | Impact | Exposure PA2 | Exposure MTR | Owner | Response |
|---|---|---|---|---|---|---|---|---|
| R1 | FIRMS unavailable or limit reached during a demo or refresh | 0.3 | 0.3 | 20 | 6.0 | 6.0 | Danel | Mitigate: use the stored 2025 run; retry requests |
| R2 | Fewer than 5 participants for H3 | 0.4 | 0.6 | 32 | 12.8 | 19.2 | Ramina | Mitigate: recruit 8 now; fix a reserve date |
| R3 | National fire sources give no data access | 0.6 | 0.6 | 16 | 9.6 | 9.6 | Both | Accept: report feasibility only; not in the MVP |
| R4 | Clustering parameters fail on other years | 0.3 | 0.3 | 40 | 12.0 | 12.0 | Danel | Mitigate: test 2024 first; report sensitivity |
| R5 | API too slow or out of memory with several years | 0.3 | 0.15 | 48 | 14.4 | 7.2 | Danel | Mitigate: benchmark early; PostGIS as fallback |
| R6 | Uneven contribution or absence of a member | 0.3 | 0.5 | 80 | 24.0 | 40.0 | Both | Mitigate: owners per issue, weekly check, cross-review |
| R7 | Financial: free hosting is not sufficient | 0.25 | 0.25 | 30 | 7.5 | 7.5 | Danel | Avoid: local Docker demo; paid VM only as reserve |
| R8 | Financial: basemap provider changes free terms | 0.15 | 0.15 | 40 | 6.0 | 6.0 | Ramina | Transfer: switch to another free style |
| R9 | Map key or personal data leaked to Git | 0.1 | 0.1 | 20 | 2.0 | 2.0 | Danel | Avoid: .env, secret scan; revoke the key |
| R10 | Industrial hotspot read as a fire by users | 0.5 | 0.5 | 24 | 12.0 | 12.0 | Ramina | Mitigate: flag, default hiding, “candidate” label |

Total exposure: PA2 106.3, MTR 121.5.
