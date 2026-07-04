"""Digital Twin computation engine.

This package implements the intelligence layer of OrbitalOps AI.  It is a
**pure computation engine** that consumes already-loaded ``Satellite`` and
``Telemetry`` domain objects and produces a ``DigitalTwinState`` — a live,
transient operational snapshot that is never persisted.

The engine operates below the Service layer and never communicates with
SQLAlchemy, CRUD, FastAPI, or the database.

Public API::

    from app.digital_twin import DigitalTwinEngine

    engine = DigitalTwinEngine()
    state = engine.generate_state(satellite, telemetry)

Modules:
    engine      — ``DigitalTwinEngine``, the central orchestrator.
    state       — ``DigitalTwinState`` and ``OperationalStatus``.
    health      — ``HealthEvaluator`` and ``EvaluationResult``.
    rules       — Concrete rule implementations.
    interfaces  — ``HealthRule`` protocol, ``RuleResult``, ``Severity``.
    simulator   — ``StateSimulator`` stub for future state evolution.
"""

from app.digital_twin.engine import DigitalTwinEngine
from app.digital_twin.health import EvaluationResult, HealthEvaluator
from app.digital_twin.interfaces import HealthRule, RuleResult, Severity
from app.digital_twin.rules import (
    BatteryRule,
    PowerRule,
    SignalStrengthRule,
    TemperatureRule,
)
from app.digital_twin.simulator import StateSimulator
from app.digital_twin.state import DigitalTwinState, OperationalStatus

__all__ = [
    "BatteryRule",
    "DigitalTwinEngine",
    "DigitalTwinState",
    "EvaluationResult",
    "HealthEvaluator",
    "HealthRule",
    "OperationalStatus",
    "PowerRule",
    "RuleResult",
    "Severity",
    "SignalStrengthRule",
    "StateSimulator",
    "TemperatureRule",
]
