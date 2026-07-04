"""Digital Twin interfaces and shared value objects.

This module defines the contracts used across the Digital Twin computation
engine.  Every health-evaluation rule must satisfy the ``HealthRule`` protocol
and return a ``RuleResult`` instance.  These abstractions decouple rule
implementations from the evaluation/aggregation logic in ``health.py``.

Typical usage::

    class MyRule:
        def evaluate(self, satellite: Satellite, telemetry: Telemetry) -> RuleResult:
            ...
            return RuleResult(score_delta=-10.0, severity=Severity.WARNING,
                              warning="Something off.", recommendation="Fix it.")
"""

from __future__ import annotations

from dataclasses import dataclass
from enum import Enum as PythonEnum
from typing import TYPE_CHECKING, Protocol, runtime_checkable

if TYPE_CHECKING:
    from app.models.satellite import Satellite
    from app.models.telemetry import Telemetry


class Severity(str, PythonEnum):
    """Severity classification for a rule evaluation outcome.

    Attributes:
        INFO: No issue detected — subsystem nominal.
        WARNING: Degraded performance — operator attention advised.
        CRITICAL: Significant failure — immediate action required.
    """

    INFO = "INFO"
    WARNING = "WARNING"
    CRITICAL = "CRITICAL"


@dataclass(frozen=True, slots=True)
class RuleResult:
    """Immutable result returned by every health-evaluation rule.

    A ``RuleResult`` encapsulates the *effect* of a single rule on the
    overall health score, along with optional human-readable diagnostics.

    Attributes:
        score_delta: Adjustment to the base health score.  Must be ``<= 0``
            (rules can only *reduce* the score).  A passing rule returns
            ``0.0``.
        severity: The severity level of the evaluation outcome.
        warning: Optional short warning message for operators.
        recommendation: Optional actionable recommendation.
    """

    score_delta: float
    severity: Severity
    warning: str | None = None
    recommendation: str | None = None


@runtime_checkable
class HealthRule(Protocol):
    """Contract that every health-evaluation rule must satisfy.

    Rules are stateless evaluators.  They inspect the provided ``satellite``
    and ``telemetry`` domain objects and return a ``RuleResult`` — they must
    **never** mutate shared state.

    Both parameters are provided regardless of whether a specific rule uses
    them, keeping the interface uniform and allowing future rules (e.g. a
    design-life rule) to leverage satellite metadata.

    Args:
        satellite: An already-loaded ``Satellite`` domain object.
        telemetry: An already-loaded ``Telemetry`` domain object.

    Returns:
        A ``RuleResult`` describing the evaluation outcome.
    """

    def evaluate(self, satellite: Satellite, telemetry: Telemetry) -> RuleResult:
        ...
