"""Health evaluation engine for the Digital Twin.

The ``HealthEvaluator`` executes every registered ``HealthRule``, aggregates
their ``RuleResult`` outputs, and computes a normalised health score on a
0–100 scale.

No individual rule calculates the final health score — that responsibility
belongs exclusively to this module.

Health Score Calculation:
    1. Start at ``BASE_SCORE = 100.0``.
    2. Execute every registered rule → collect ``list[RuleResult]``.
    3. Sum all ``score_delta`` values (each ≤ 0).
    4. ``raw_score = BASE_SCORE + sum(deltas)``.
    5. Clamp to ``[0.0, 100.0]``.
    6. Derive ``OperationalStatus`` from the clamped score.

Operational Status Derivation:
    * ``score >= 75`` → NOMINAL
    * ``score >= 50`` → DRIFTING
    * ``score <  50`` → CRITICAL
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import TYPE_CHECKING, Sequence

from app.digital_twin.interfaces import HealthRule, RuleResult, Severity
from app.digital_twin.state import OperationalStatus

if TYPE_CHECKING:
    from app.models.satellite import Satellite
    from app.models.telemetry import Telemetry


# -- Thresholds for OperationalStatus derivation ----------------------------

_STATUS_NOMINAL_THRESHOLD: float = 75.0
_STATUS_DRIFTING_THRESHOLD: float = 50.0


@dataclass(frozen=True, slots=True)
class EvaluationResult:
    """Aggregated outcome of all rule evaluations.

    Attributes:
        health_score: Normalised score clamped to 0–100.
        operational_status: Derived from ``health_score``.
        warnings: Collected non-None warning strings from all rules.
        recommendations: Collected non-None recommendation strings.
        rule_results: Raw ``RuleResult`` list for traceability.
    """

    health_score: float
    operational_status: OperationalStatus
    warnings: list[str]
    recommendations: list[str]
    rule_results: list[RuleResult]


class HealthEvaluator:
    """Orchestrate rule execution and health score aggregation.

    The evaluator holds a sequence of ``HealthRule`` instances and applies
    each one to a (satellite, telemetry) pair.  Results are aggregated into
    an ``EvaluationResult`` containing the normalised health score, derived
    operational status, and collected diagnostics.

    Args:
        rules: An ordered sequence of ``HealthRule`` instances to execute.
            Rules are evaluated in the order provided; the evaluation order
            does not affect the final score (addition is commutative), but
            it determines the ordering of warnings and recommendations.

    Example::

        evaluator = HealthEvaluator(rules=[BatteryRule(), TemperatureRule()])
        result = evaluator.evaluate(satellite, telemetry)
        print(result.health_score, result.operational_status)
    """

    BASE_SCORE: float = 100.0
    MIN_SCORE: float = 0.0
    MAX_SCORE: float = 100.0

    def __init__(self, rules: Sequence[HealthRule]) -> None:
        self._rules: list[HealthRule] = list(rules)

    # -- Public API ---------------------------------------------------------

    def evaluate(
        self, satellite: Satellite, telemetry: Telemetry
    ) -> EvaluationResult:
        """Execute all rules and produce an aggregated evaluation.

        Args:
            satellite: An already-loaded ``Satellite`` domain object.
            telemetry: An already-loaded ``Telemetry`` domain object.

        Returns:
            An ``EvaluationResult`` with the computed health score,
            operational status, warnings, recommendations, and raw rule
            results.
        """
        rule_results = [rule.evaluate(satellite, telemetry) for rule in self._rules]
        health_score, warnings, recommendations = self._aggregate(rule_results)
        operational_status = self._determine_status(health_score)

        return EvaluationResult(
            health_score=health_score,
            operational_status=operational_status,
            warnings=warnings,
            recommendations=recommendations,
            rule_results=rule_results,
        )

    # -- Internals ----------------------------------------------------------

    @staticmethod
    def _aggregate(
        results: list[RuleResult],
    ) -> tuple[float, list[str], list[str]]:
        """Sum score deltas and collect diagnostics.

        Args:
            results: List of ``RuleResult`` from all rules.

        Returns:
            A tuple of (clamped health score, warnings, recommendations).
        """
        total_delta = sum(r.score_delta for r in results)
        raw_score = HealthEvaluator.BASE_SCORE + total_delta
        clamped_score = max(
            HealthEvaluator.MIN_SCORE,
            min(HealthEvaluator.MAX_SCORE, raw_score),
        )

        warnings = [r.warning for r in results if r.warning is not None]
        recommendations = [
            r.recommendation for r in results if r.recommendation is not None
        ]

        return clamped_score, warnings, recommendations

    @staticmethod
    def _determine_status(score: float) -> OperationalStatus:
        """Derive ``OperationalStatus`` from a normalised health score.

        Args:
            score: Health score in the range [0, 100].

        Returns:
            The corresponding ``OperationalStatus`` value.
        """
        if score >= _STATUS_NOMINAL_THRESHOLD:
            return OperationalStatus.NOMINAL
        if score >= _STATUS_DRIFTING_THRESHOLD:
            return OperationalStatus.DRIFTING
        return OperationalStatus.CRITICAL
