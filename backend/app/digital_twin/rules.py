"""Concrete health-evaluation rules for the Digital Twin engine.

Each rule is an independent, stateless class satisfying the ``HealthRule``
protocol.  Rules inspect specific telemetry and/or satellite fields and
return a ``RuleResult`` — they **never** mutate shared state.

All threshold values are constructor parameters with sensible defaults,
making rules configurable without subclassing.

Available rules:
    - ``BatteryRule``         — evaluates ``telemetry.battery``.
    - ``TemperatureRule``     — evaluates ``telemetry.temperature``.
    - ``SignalStrengthRule``  — evaluates ``telemetry.signal_strength``.
    - ``PowerRule``           — evaluates computed power from
      ``telemetry.voltage × telemetry.current``.
"""

from __future__ import annotations

from typing import TYPE_CHECKING

from app.digital_twin.interfaces import RuleResult, Severity

if TYPE_CHECKING:
    from app.models.satellite import Satellite
    from app.models.telemetry import Telemetry


# ---------------------------------------------------------------------------
# Battery Rule
# ---------------------------------------------------------------------------


class BatteryRule:
    """Evaluate satellite battery charge level.

    Thresholds (defaults):
        * ``>= warn``   → INFO (no penalty).
        * ``< warn``    → WARNING, score_delta = -15.
        * ``< critical`` → CRITICAL, score_delta = -30.

    Args:
        warn: Warning threshold (battery percentage).  Default ``30``.
        critical: Critical threshold (battery percentage).  Default ``15``.
    """

    def __init__(self, *, warn: int = 30, critical: int = 15) -> None:
        self._warn = warn
        self._critical = critical

    def evaluate(self, satellite: Satellite, telemetry: Telemetry) -> RuleResult:
        """Evaluate battery health from ``telemetry.battery``."""
        battery: int = telemetry.battery

        if battery < self._critical:
            return RuleResult(
                score_delta=-30.0,
                severity=Severity.CRITICAL,
                warning=f"Battery critically low at {battery}%.",
                recommendation="Initiate power-saving mode and reduce payload consumption.",
            )

        if battery < self._warn:
            return RuleResult(
                score_delta=-15.0,
                severity=Severity.WARNING,
                warning=f"Battery below threshold at {battery}%.",
                recommendation="Reduce payload power consumption.",
            )

        return RuleResult(score_delta=0.0, severity=Severity.INFO)


# ---------------------------------------------------------------------------
# Temperature Rule
# ---------------------------------------------------------------------------


class TemperatureRule:
    """Evaluate spacecraft temperature against safe operating bounds.

    The rule defines two envelopes — a *warning* band and a *critical* band.
    Readings inside both are nominal; readings outside the warning band but
    inside the critical band trigger a WARNING; readings beyond the critical
    band trigger CRITICAL.

    Args:
        warn_low: Low-end warning threshold (°C).  Default ``-10``.
        warn_high: High-end warning threshold (°C).  Default ``45``.
        critical_low: Low-end critical threshold (°C).  Default ``-20``.
        critical_high: High-end critical threshold (°C).  Default ``60``.
    """

    def __init__(
        self,
        *,
        warn_low: float = -10.0,
        warn_high: float = 45.0,
        critical_low: float = -20.0,
        critical_high: float = 60.0,
    ) -> None:
        self._warn_low = warn_low
        self._warn_high = warn_high
        self._critical_low = critical_low
        self._critical_high = critical_high

    def evaluate(self, satellite: Satellite, telemetry: Telemetry) -> RuleResult:
        """Evaluate temperature health from ``telemetry.temperature``."""
        temp: float = telemetry.temperature

        if temp < self._critical_low or temp > self._critical_high:
            direction = "low" if temp < self._critical_low else "high"
            return RuleResult(
                score_delta=-25.0,
                severity=Severity.CRITICAL,
                warning=f"Temperature critically {direction} at {temp}°C.",
                recommendation="Activate thermal management protocols immediately.",
            )

        if temp < self._warn_low or temp > self._warn_high:
            direction = "low" if temp < self._warn_low else "high"
            return RuleResult(
                score_delta=-10.0,
                severity=Severity.WARNING,
                warning=f"Temperature {direction} at {temp}°C.",
                recommendation="Monitor thermal subsystem and adjust heater/radiator duty cycle.",
            )

        return RuleResult(score_delta=0.0, severity=Severity.INFO)


# ---------------------------------------------------------------------------
# Signal Strength Rule
# ---------------------------------------------------------------------------


class SignalStrengthRule:
    """Evaluate communication signal strength.

    Thresholds (defaults):
        * ``>= warn``   → INFO (no penalty).
        * ``< warn``    → WARNING, score_delta = -15.
        * ``< critical`` → CRITICAL, score_delta = -30.

    Args:
        warn: Warning threshold (signal strength 0–100).  Default ``40``.
        critical: Critical threshold (signal strength 0–100).  Default ``20``.
    """

    def __init__(self, *, warn: int = 40, critical: int = 20) -> None:
        self._warn = warn
        self._critical = critical

    def evaluate(self, satellite: Satellite, telemetry: Telemetry) -> RuleResult:
        """Evaluate signal health from ``telemetry.signal_strength``."""
        strength: int = telemetry.signal_strength

        if strength < self._critical:
            return RuleResult(
                score_delta=-30.0,
                severity=Severity.CRITICAL,
                warning=f"Signal strength critically low at {strength}.",
                recommendation="Attempt antenna re-pointing and verify ground station link.",
            )

        if strength < self._warn:
            return RuleResult(
                score_delta=-15.0,
                severity=Severity.WARNING,
                warning=f"Signal strength degraded at {strength}.",
                recommendation="Schedule ground station pass for link quality assessment.",
            )

        return RuleResult(score_delta=0.0, severity=Severity.INFO)


# ---------------------------------------------------------------------------
# Power Rule
# ---------------------------------------------------------------------------


class PowerRule:
    """Evaluate power subsystem health using voltage and current.

    Computes instantaneous power output as ``voltage × current`` (watts) and
    evaluates against configurable thresholds.  This rule is orbit-independent
    and provides a reliable long-term health metric for the power subsystem.

    Thresholds (defaults):
        * ``>= warn``   → INFO (no penalty).
        * ``< warn``    → WARNING, score_delta = -15.
        * ``< critical`` → CRITICAL, score_delta = -25.

    Args:
        warn: Warning threshold in watts.  Default ``50.0``.
        critical: Critical threshold in watts.  Default ``20.0``.
    """

    def __init__(self, *, warn: float = 50.0, critical: float = 20.0) -> None:
        self._warn = warn
        self._critical = critical

    def evaluate(self, satellite: Satellite, telemetry: Telemetry) -> RuleResult:
        """Evaluate power health from ``telemetry.voltage × telemetry.current``."""
        power: float = telemetry.voltage * telemetry.current

        if power < self._critical:
            return RuleResult(
                score_delta=-25.0,
                severity=Severity.CRITICAL,
                warning=f"Power output critically low at {power:.1f}W.",
                recommendation=(
                    "Verify solar panel orientation and check for electrical faults."
                ),
            )

        if power < self._warn:
            return RuleResult(
                score_delta=-15.0,
                severity=Severity.WARNING,
                warning=f"Power output below nominal at {power:.1f}W.",
                recommendation="Review solar panel efficiency and load distribution.",
            )

        return RuleResult(score_delta=0.0, severity=Severity.INFO)
