# Existing Systems and Technology Comparison

## 1. Existing systems

### Criteria
| ID | Criterion | Why it matters |
|---|---|---|
| C1 | Covers Kazakhstan | Study area |
| C2 | Near-real-time updates | Users act on current fires |
| C3 | Groups active-fire detections into events | Points are not fires |
| C4 | Uses time when grouping | Separates fires at the same place in different seasons |
| C5 | Filters static or industrial heat sources | 23.5% of raw VIIRS records are non-vegetation |
| C6 | Programmatic API for results | Integration with other tools |
| C7 | Event metrics (area, duration, FRP) | Interpretation of size and intensity |
| C8 | Interactive web map with filters | Exploration by non-specialists |
| C9 | Free to use | Accessibility |
| C10 | Open, reproducible, self-hostable method | Transparency and local adaptation |

### Comparison (Y = yes, P = partial, N = no, ND = not documented)
| System | C1 | C2 | C3 | C4 | C5 | C6 | C7 | C8 | C9 | C10 |
|---|---|---|---|---|---|---|---|---|---|---|
| NASA FIRMS Fire Map and API [1] | Y | Y | N | N | P | Y | N | Y | Y | N |
| GWIS Current Situation Viewer / GlobFire [2], [3] | Y | Y | P | P | ND | P | P | Y | Y | N |
| Global Forest Watch fire alerts [4] | Y | Y | N | N | ND | Y | N | Y | Y | P |
| NASA FEDS [5], [6] | N | Y | Y | Y | ND | Y | Y | P | Y | Y |
| Desktop GIS: QGIS with ST-DBSCAN [7] | Y | N | P | Y | P | N | P | N | Y | Y |
| **PyroScope (this project)** | Y | Y | Y | Y | Y | Y | Y | Y | Y | Y |

- **FIRMS:** global NRT detections, Area API with a free MAP_KEY, web map; each detection is a separate point; the source-type field is available only in the standard (archive) product.
- **GWIS:** active fires (MODIS/VIIRS), NRT burnt-area perimeters, WMS services; GlobFire events are derived from the MODIS burned-area product, not from active fires in NRT.
- **Global Forest Watch:** MODIS/VIIRS fire alerts with subscriptions and area statistics; individual alerts.
- **NASA FEDS:** clusters VIIRS detections into fire events every 12 hours with perimeters and FRP; only USA and Canada, fires > 4 km².
- **QGIS ST-DBSCAN:** can group FIRMS points into events, but manually, with GIS skills, no API or live updates.

**Why PyroScope is needed.** No compared system satisfies C1, C3 and C4 together. PyroScope combines open
FIRMS data, transparent cleaning, spatiotemporal clustering and a web interface for Kazakhstan.
Limitations: single data provider; candidate events without perimeter modelling; not yet evaluated with
professional users.

## 2. Technology decisions
Constraints: two-person team, about 150 hours per person, Python and JavaScript skills, free and open tools.
Baseline in every decision: manual CSV download from FIRMS and inspection in a desktop GIS or spreadsheet.

### D1. Backend framework — FastAPI (chosen) vs Flask vs Django REST framework
| Criterion | FastAPI | Flask | Django REST |
|---|---|---|---|
| Python data stack | Native | Native | Native |
| OpenAPI docs | Built in | Extensions | Extensions |
| Validation and typing | Built in (Pydantic) | Manual | Serializers |
| Background tasks (live refresh) | Built in | Extra library | Celery or similar |
| Weight for an API without accounts | Light | Light | Heavy |

FastAPI gives typed validation, OpenAPI docs and background tasks without extra components.

### D2. Data storage — files + in-memory pandas (chosen for MVP) vs PostgreSQL/PostGIS vs MongoDB
| Criterion | Files + pandas | PostGIS | MongoDB |
|---|---|---|---|
| Current volume (~10⁵ rows/year) | Yes | Yes | Yes |
| Spatial indexing | In code (BallTree) | Excellent | Basic |
| Setup effort | None | Server, migrations | Server |
| Reproducibility | High (runs as files) | Dumps | Dumps |
| Scaling to many years | Limited | High | Medium |

One year fits in memory and file outputs are reproducible; PostGIS is the planned upgrade when multi-year
data break SC-6.

### D3. Event detection — spatiotemporal DBSCAN (chosen) vs grid binning vs k-means vs HDBSCAN
| Criterion | ST-DBSCAN | Grid binning | k-means | HDBSCAN |
|---|---|---|---|---|
| Number of events known in advance | Not needed | Not needed | Needed | Not needed |
| Noise labelling | Yes | No | No | Yes |
| Explicit time threshold | Yes | Fixed bins | No | No |
| Arbitrary shapes | Yes | No | No | Yes |
| Interpretable parameters (km, days) | Yes | Yes | No | Partly |

ST-DBSCAN expresses the event definition in physical units ("within 3 km and 2 days") and its sensitivity
can be reported transparently.

### D4. Web map — MapLibre GL JS (chosen) vs Mapbox GL JS vs Leaflet
| Criterion | MapLibre | Mapbox GL JS | Leaflet |
|---|---|---|---|
| Rendering 10⁴–10⁵ features | WebGL | WebGL | Slower for large layers |
| Data-driven styling | Yes | Yes | Limited |
| Licence and cost | Open source, no token | Proprietary terms, token, usage pricing | Open source |
| Compatibility with earlier Mapbox prototype | High | Same | Rewrite |

The first prototype used Mapbox GL JS; it was replaced by MapLibre to remove the access token and paid
dependency while keeping WebGL performance and a compatible API.

### D5. Component interaction — REST + JSON/GeoJSON (chosen) vs GraphQL vs static files
| Criterion | REST + GeoJSON | GraphQL | Static files |
|---|---|---|---|
| Fits map libraries | Directly | Conversion | Directly |
| Filtering | Query parameters | Query language | Not possible |
| Live refresh | POST + polling | Mutations/subscriptions | Not possible |
| Learning curve | Low | Higher | Lowest |

A few fixed views with filters map naturally to REST endpoints; GeoJSON goes straight to the map.

### Chosen stack
| Layer | Baseline | Chosen |
|---|---|---|
| Data source | Manual CSV download | FIRMS archives + Area API |
| Processing | Spreadsheet / desktop GIS | Python, pandas, NumPy, SciPy, scikit-learn |
| Event detection | Manual grouping | Spatiotemporal DBSCAN |
| Storage | Local CSV | Versioned run folders; PostGIS planned |
| Backend | None | FastAPI, Uvicorn, pytest |
| Frontend | FIRMS Fire Map | React 18, Vite, MapLibre GL JS |
| Process | — | GitHub PRs and tags, YouTrack board |

## References
[1] NASA LANCE, "FIRMS: Active fire data and Area API." https://firms.modaps.eosdis.nasa.gov/api/
[2] European Commission JRC, "Global Wildfire Information System: Applications." https://gwis.jrc.ec.europa.eu/applications
[3] T. Artés et al., "A global wildfire dataset for the analysis of fire regimes and fire behaviour," *Sci. Data*, vol. 6, Art. no. 296, 2019, doi: 10.1038/s41597-019-0312-2.
[4] S. Minnemeyer, S. Sargent, and M. Weisse, "Fighting fires with satellites: VIIRS fire data now available on Global Forest Watch," GFW Blog. https://www.globalforestwatch.org/blog/data-and-tools/fighting-fires-with-satellites-viirs-fire-data-now-available-on-global-forest-watch
[5] Y. Chen et al., "California wildfire spread derived using VIIRS satellite observations and an object-based tracking system," *Sci. Data*, vol. 9, Art. no. 249, 2022, doi: 10.1038/s41597-022-01343-0.
[6] NASA Earthdata GIS, "FEDS fire perimeters NRT (12-hourly)." https://gis.earthdata.nasa.gov/image/rest/services/FireTracking/Fire_Events_Data_Suite_Fire_Perimeters_NRT/MapServer
[7] QGIS Planet, "Analyzing and visualizing large-scale fire events using QGIS processing with ST-DBSCAN." https://plugins.qgis.org/planet/tag/firms
