# ADR 0001: Spatiotemporal DBSCAN for event detection
**Status:** accepted, December 2026

## Context
FIRMS gives pixels, not fires. The number of fires is unknown, shapes are irregular, and the same field can burn in spring and autumn (FR-04).

## Decision
Two detections are neighbours if they are within 3 km and 2 days. Minimum 2 points. VIIRS and MODIS are clustered separately, so MODIS stays independent for H1.

## Alternatives
Grid by cell and day: cell edges split fires. k-means: needs the number of clusters and gives convex shapes. HDBSCAN: no direct time threshold, harder to explain.

## Consequences
The result depends on the thresholds, so a 12-setting sensitivity grid is reported. Chaining can join neighbouring fires in dense periods.
