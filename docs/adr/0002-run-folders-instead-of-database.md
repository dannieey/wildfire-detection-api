# ADR 0002: Versioned run folders instead of a database
**Status:** accepted, December 2026

## Context
One year is about 100,000 detections and 11,000 events. Results must be reproducible and easy to start (NFR-01, NFR-06).

## Decision
Every run writes CSV, GeoJSON and JSON files to `data/processed/<dataset>/`. The API loads them into memory.

## Alternatives
PostgreSQL + PostGIS: strong spatial queries, but needs a server and migrations. MongoDB: weaker spatial functions for tabular data.

## Consequences
No concurrent writes and memory grows with the number of years. Revisit if NFR-02 fails with several years.
