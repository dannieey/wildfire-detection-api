# Literature Review

## 1. Search strategy
Sources were searched in Google Scholar, ScienceDirect, MDPI, IEEE Xplore and Scopus with combinations of
*active fire*, *thermal anomaly*, *MODIS*, *VIIRS*, *FIRMS*, *fire event*, *spatiotemporal clustering*,
*DBSCAN* and *Kazakhstan / Central Asia*. Peer-reviewed papers were included; recent work (2021–2026) was
prioritised for event reconstruction, together with foundational works on the sensors and on DBSCAN. One
recent preprint is included and marked as such. 17 publications are analysed: 16 peer-reviewed, 7 from
2021–2026.

## 2. Critical review

**Satellite active-fire products.** MODIS C6 detects fire pixels at 1 km with 0–100% confidence [1]; VIIRS
375 m detects smaller and cooler fires with low/nominal/high confidence [2]. FIRMS archives and distributes
both [3]. A detection is a hot pixel, not a fire; the products contain commission errors and non-fire heat
sources such as gas flares [4], and the two sensors must be harmonised before comparison.

**From pixels to fire events.** DBSCAN groups points without fixing the number of clusters and labels
isolated points as noise [5]; ST-DBSCAN adds a temporal threshold [6]. The Global Fire Atlas [7] and
GlobFire [8] build fire events from the MODIS burned-area product, but they are research datasets produced
with a delay of months. FEDS clusters VIIRS detections into fire objects every 12 hours [9] but runs only
for the United States and Canada and for fires larger than 4 km². Dastour et al. automate active-fire
clustering and perimeter modelling for forest fires in Canada [10]; FireCluster combines several satellite
sources [11]; Deng et al. reconstruct more than 41,000 forest-fire events in Yunnan and show that event-level
analysis is more informative than pixel counts [12]; a 2026 preprint tracks events from geostationary
MTG-FCI hotspots in near real time [13]. None targets Kazakhstan, and most are offline studies or
region-specific products rather than reusable tools.

**Computational and operational approaches.** Machine learning in wildfire science focuses mainly on
prediction and mapping [14]; deep learning improves pixel-level detection [15]. These are different tasks
from organising detections into events.

**Kazakhstan and Central Asia.** Burned area in Central Kazakhstan varies strongly with climate [16], and
Kazakhstan dominates the burned area of Central Asian dry lands [17]. These studies use yearly or monthly
aggregates and provide no event-level tools.

## 3. Analysis table
| # | Source | Type | Focus and method | Key finding | Limitation | Use in this project |
|---|---|---|---|---|---|---|
| 1 | Giglio et al., 2016 | Journal | MODIS C6 active-fire algorithm | 1 km detections, 0–100% confidence | Coarse; pixel level | Confidence mapping; MODIS for H1 |
| 2 | Schroeder et al., 2014 | Journal | VIIRS 375 m algorithm | Detects smaller fires | Commission errors; no events | Main sensor; confidence filter |
| 3 | Davies et al., 2009 | Journal | FIRMS distribution system | Free global distribution | Points only | Data source and API |
| 4 | Elvidge et al., 2016 | Journal | VIIRS gas-flaring survey | Flares are persistent hot spots | Flares, not fires | Source-type filter; persistent-hotspot flag |
| 5 | Ester et al., 1996 | Conference | DBSCAN | Arbitrary-shape clusters with noise | Spatial only | Basis of the method |
| 6 | Birant and Kut, 2007 | Journal | ST-DBSCAN | Adds temporal threshold | User-chosen parameters | Direct basis; H2 baseline |
| 7 | Andela et al., 2019 | Journal | Global Fire Atlas | Size, duration, speed per fire | Offline; months of delay | Value of event metrics |
| 8 | Artés et al., 2019 | Journal | GlobFire (GWIS) | Space-time grouping of burned patches | Burned area, not NRT | Related event product |
| 9 | Chen et al., 2022 | Journal | FEDS object-based tracking (VIIRS) | 12-hourly perimeters and FRP | USA/Canada only; > 4 km² | Closest operational precedent |
| 10 | Dastour et al., 2024 | Journal | Active-fire clustering and perimeter models | Automated clustering supports management | Forest fires, Canada | Supports automated design |
| 11 | Chen et al., 2026 | Journal | FireCluster multi-source clustering | Multi-source events more complete | Algorithm, not a tool | Future multi-sensor extension |
| 12 | Deng et al., 2026 | Journal | Event-level reconstruction, Yunnan | Events more informative than pixel counts | Offline, one province | Supports event-level approach |
| 13 | Paugam et al., 2026 | Preprint | Event tracking from MTG-FCI | NRT event monitoring is feasible | Not peer-reviewed; Europe | Supports NRT event layer |
| 14 | Jain et al., 2020 | Review | ML in wildfire science | ML mainly for prediction | Different task | Defines out-of-scope |
| 15 | Kang et al., 2023 | Journal | Deep learning active-fire detection | Better detection | Pixel level | Detection is a separate problem |
| 16 | Xu et al., 2021 | Journal | Burned area and climate, Central Kazakhstan | Strong interannual variability | Aggregates only | Regional relevance |
| 17 | Loboda et al., 2012 | Journal | MODIS fire monitoring, Central Asia | Kazakhstan dominates regional burned area | Older data; no events | Regional relevance |

## 4. What is known, gap and limitations
**Known.** Active-fire products are reliable but pixel-level and contain non-fire heat [1], [2], [4];
spatiotemporal density-based clustering turns detections into events [5], [6]; event-level products are
more informative than pixel counts [7], [12].

**Gap.** Event products are offline datasets [7], [8], operational only elsewhere [9], or algorithms without
a reusable tool [10], [11]. There is no open, lightweight system with near-real-time candidate fire events
for Kazakhstan through an API and an interactive map, and no evaluation of such a workflow on Kazakh data.

**Limitations taken into account.** Outputs are labelled candidate events; clustering parameters change
results, so a sensitivity analysis is reported; cross-sensor agreement is checked with a null model; a
persistent-hotspot rule complements the FIRMS source-type flag; fire prediction is out of scope.

## References
[1] L. Giglio, W. Schroeder, and C. O. Justice, "The collection 6 MODIS active fire detection algorithm and fire products," *Remote Sens. Environ.*, vol. 178, pp. 31–41, 2016, doi: 10.1016/j.rse.2016.02.054.
[2] W. Schroeder, P. Oliva, L. Giglio, and I. A. Csiszar, "The new VIIRS 375 m active fire detection data product: Algorithm description and initial assessment," *Remote Sens. Environ.*, vol. 143, pp. 85–96, 2014, doi: 10.1016/j.rse.2013.12.008.
[3] D. K. Davies, S. Ilavajhala, M. M. Wong, and C. O. Justice, "Fire Information for Resource Management System: Archiving and distributing MODIS active fire data," *IEEE Trans. Geosci. Remote Sens.*, vol. 47, no. 1, pp. 72–79, 2009, doi: 10.1109/TGRS.2008.2002076.
[4] C. D. Elvidge, M. Zhizhin, K. Baugh, F.-C. Hsu, and T. Ghosh, "Methods for global survey of natural gas flaring from Visible Infrared Imaging Radiometer Suite data," *Energies*, vol. 9, no. 1, Art. no. 14, 2016, doi: 10.3390/en9010014.
[5] M. Ester, H.-P. Kriegel, J. Sander, and X. Xu, "A density-based algorithm for discovering clusters in large spatial databases with noise," in *Proc. KDD-96*, Portland, OR, USA, 1996, pp. 226–231.
[6] D. Birant and A. Kut, "ST-DBSCAN: An algorithm for clustering spatial–temporal data," *Data Knowl. Eng.*, vol. 60, no. 1, pp. 208–221, 2007, doi: 10.1016/j.datak.2006.01.013.
[7] N. Andela et al., "The Global Fire Atlas of individual fire size, duration, speed and direction," *Earth Syst. Sci. Data*, vol. 11, no. 2, pp. 529–552, 2019, doi: 10.5194/essd-11-529-2019.
[8] T. Artés et al., "A global wildfire dataset for the analysis of fire regimes and fire behaviour," *Sci. Data*, vol. 6, Art. no. 296, 2019, doi: 10.1038/s41597-019-0312-2.
[9] Y. Chen et al., "California wildfire spread derived using VIIRS satellite observations and an object-based tracking system," *Sci. Data*, vol. 9, Art. no. 249, 2022, doi: 10.1038/s41597-022-01343-0.
[10] H. Dastour, H. Bhuian, M. R. Ahmed, and Q. K. Hassan, "Active fire clustering and spatiotemporal dynamic models for forest fire management," *Fire*, vol. 7, no. 10, Art. no. 355, 2024, doi: 10.3390/fire7100355.
[11] R. Chen, X. Rui, J. Zhang, and W. Song, "FireCluster: A multi-source satellite active fire data clustering algorithm for comprehensive wildfire event identification," *Sci. Remote Sens.*, vol. 13, Art. no. 100423, 2026, doi: 10.1016/j.srs.2026.100423.
[12] H. Deng, J. Zhao, L. Wang, and F. Zhao, "Spatiotemporal dynamics and driving patterns of forest fires in Yunnan Province, China: An empirical study based on event-level reconstruction from multi-source remote sensing (2012–2024)," *Remote Sens.*, vol. 18, no. 9, Art. no. 1359, 2026, doi: 10.3390/rs18091359.
[13] R. Paugam et al., "Leveraging MTG-FCI fire observations for event-based fire behavior monitoring from near-real-time operation to seasonal analysis," arXiv:2606.06016, 2026.
[14] P. Jain et al., "A review of machine learning applications in wildfire science and management," *Environ. Rev.*, vol. 28, no. 4, pp. 478–505, 2020, doi: 10.1139/er-2020-0019.
[15] Y. Kang, T. Sung, and J. Im, "Toward an adaptable deep-learning model for satellite-based wildfire monitoring with consideration of environmental conditions," *Remote Sens. Environ.*, vol. 298, Art. no. 113814, 2023, doi: 10.1016/j.rse.2023.113814.
[16] Y. Xu, Z. Lin, and C. Wu, "Spatiotemporal variation of the burned area and its relationship with climatic factors in Central Kazakhstan," *Remote Sens.*, vol. 13, no. 2, Art. no. 313, 2021, doi: 10.3390/rs13020313.
[17] T. V. Loboda, L. Giglio, L. Boschetti, and C. O. Justice, "Regional fire monitoring and characterization using global NASA MODIS fire products in dry lands of Central Asia," *Front. Earth Sci.*, vol. 6, no. 2, pp. 196–205, 2012, doi: 10.1007/s11707-012-0313-3.
