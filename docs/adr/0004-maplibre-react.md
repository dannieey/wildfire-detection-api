# ADR 0004: MapLibre GL JS with React
**Status:** accepted, December 2026

## Context
Thousands of styled points must stay smooth, and the client must hold no secret (FR-13, NFR-05).

## Decision
React with MapLibre GL JS and a free basemap.

## Alternatives
Mapbox GL JS: token and usage-based price. Leaflet: slower for large layers.

## Consequences
The user device needs WebGL; the basemap needs internet access.
