# ADR-001: Satellite Lifecycle Metadata

## Status

Accepted

## Context

The Satellite entity is the central domain record for OrbitalOps AI. Future
modules such as telemetry, ground stations, digital twin, AI diagnosis, and
mission control will reference satellites, but they should not require satellite
metadata to own their operational state.

## Decision

Satellite stores persistent spacecraft metadata only: identity, classification,
ownership, mission, physical attributes, and lifecycle timestamps.

Telemetry remains a separate time-series entity linked to Satellite by
`satellite_id`. This keeps high-volume operational samples independent from
comparatively stable metadata and prevents telemetry ingestion concerns from
leaking into satellite management.

Satellites are archived with `deleted_at` instead of hard deleted. Soft deletion
preserves historical references for telemetry and future mission records while
allowing active satellite lists to exclude archived records by default.

Lifecycle timestamps are standardized as `created_at`, `updated_at`, and
`deleted_at`. These fields provide consistent auditability across future modules
and make lifecycle behavior explicit at the persistence boundary.

## Consequences

Queries for normal satellite workflows must filter out records where
`deleted_at` is set. The CRUD layer owns those filters so API and service layers
remain free of persistence details.

Active satellite names are unique while archived records can retain their
original names. This supports operational clarity without requiring physical
deletion.
