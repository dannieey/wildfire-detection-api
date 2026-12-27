# ADR 0003: REST with GeoJSON on FastAPI
**Status:** accepted, December 2026

## Context
The map needs GeoJSON; other tools need simple access (FR-07, FR-12).

## Decision
FastAPI serves read endpoints with query filters and one background refresh.

## Alternatives
GraphQL: extra schema without benefit for fixed views. Static files: no filters or refresh. Flask: OpenAPI and validation need extensions.

## Consequences
Full-year responses are large; clients should use filters and `limit`.
