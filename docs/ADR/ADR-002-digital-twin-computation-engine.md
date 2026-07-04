# ADR-002: Digital Twin Computation Engine

## Status
Accepted

## Context
OrbitalOps AI requires an intelligence layer capable of evaluating satellite health from live telemetry data. The system needs to:

- Generate a computed operational state for any satellite given its metadata and telemetry.
- Evaluate health across multiple subsystems (power, thermal, communication, battery).
- Produce a normalised health score, warnings, and actionable recommendations.
- Remain fully decoupled from persistence, networking, and API concerns.
- Provide clear extension points for Sprint 6 AI diagnostics and predictive maintenance.

The existing architecture defines a strict unidirectional layered model (API → Service → CRUD → Database). The Digital Twin must slot below the Service layer without introducing new database entities, API endpoints, or CRUD operations.

## Decision
Implement a **pure computation engine** in `backend/app/digital_twin/` with the following design:

### Architecture Position
The Digital Twin sits below the Service layer. It receives already-loaded `Satellite` and `Telemetry` ORM objects (domain objects) and returns an ephemeral `DigitalTwinState` dataclass. It never imports from `api/`, `crud/`, `database/`, or `schemas/`.

### State Representation
`DigitalTwinState` is implemented as a **Python `dataclass`** (not Pydantic). Rationale: these are transient, in-memory computation artifacts that are never serialised from untrusted input, never persisted, and never returned directly through an API boundary. Dataclasses are lighter, have no Pydantic coupling, and keep the module self-contained.

### Rule Engine
A Protocol-based (`typing.Protocol`) rule system where each rule:
- Implements `evaluate(satellite, telemetry) → RuleResult`.
- Is stateless — produces no side effects.
- Returns a frozen `RuleResult` dataclass with `score_delta`, `severity`, `warning`, and `recommendation`.
- Accepts configurable thresholds via constructor parameters.

### Health Scoring
Subtractive scoring from a base of 100. Each rule may subtract from the base. The final score is clamped to [0, 100]. `OperationalStatus` (NOMINAL / DRIFTING / CRITICAL) is derived from threshold bands on the final score.

### Simulation Stub
A `StateSimulator` with a no-op `project()` method serves as the documented extension point for Sprint 6+ state prediction.

## Consequences

### Positive
- **Fully testable** without a database or HTTP server — all tests use `SimpleNamespace` mocks.
- **Extensible** — new rules can be added by implementing the `HealthRule` protocol without modifying existing code (Open/Closed Principle).
- **Sprint 6 ready** — `HealthEvaluator` accepts any `Sequence[HealthRule]`, so AI diagnostic rules can be injected. `StateSimulator.project()` is the hook for predictive evolution.
- **Zero schema migration** — no database changes required.
- **Low coupling** — the module depends only on `models/` for type hints (guarded behind `TYPE_CHECKING`).

### Negative
- `DigitalTwinState` will need a Pydantic response wrapper if exposed via an API endpoint in a future sprint. This is a deliberate trade-off: the wrapper belongs in the `schemas/` layer, not in the computation engine.
- Default rule thresholds (e.g., battery warn=30%, power warn=50W) are engineering estimates, not domain-validated. They are configurable and can be calibrated without code changes.
