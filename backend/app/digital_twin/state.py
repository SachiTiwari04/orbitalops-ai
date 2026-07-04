"""Digital Twin state representation.

This module defines the computed output of the Digital Twin engine.  A
``DigitalTwinState`` instance is a point-in-time snapshot of a satellite's
operational health — it is **never persisted** and exists only for the
lifetime of the computation that created it.

The ``OperationalStatus`` enum classifies the overall operational condition
derived from the normalised health score.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime
from enum import Enum as PythonEnum
from uuid import UUID


class OperationalStatus(str, PythonEnum):
    """Computed operational condition of a satellite.

    This reflects the *evaluated health* of the satellite based on its
    telemetry, **not** the administrative lifecycle state captured by
    ``SatelliteStatus`` (ACTIVE / STANDBY / MAINTENANCE / …).

    Attributes:
        NOMINAL: All subsystems healthy — no operator action required.
        DRIFTING: Degraded performance detected — monitoring advised.
        CRITICAL: Significant failures — immediate intervention required.
    """

    NOMINAL = "NOMINAL"
    DRIFTING = "DRIFTING"
    CRITICAL = "CRITICAL"


@dataclass(slots=True)
class DigitalTwinState:
    """Computed operational snapshot of a satellite.

    Constructed by ``DigitalTwinEngine.generate_state()`` from a ``Satellite``
    and ``Telemetry`` pair.  This object is ephemeral — it is returned to the
    caller and never stored.

    Health Score Interpretation:
        90–100  Excellent — all subsystems nominal.
        75–89   Healthy   — minor deviations, no action required.
        50–74   Warning   — degraded performance, operator attention needed.
        25–49   Critical  — significant failures, immediate action required.
         0–24   Failure   — multiple subsystem failures, emergency protocols.

    Attributes:
        satellite_id: UUID of the evaluated satellite.
        timestamp: Telemetry timestamp used as input for this evaluation.
        health_score: Normalised health score on a 0–100 scale.
        battery_percentage: Battery charge level from telemetry.
        temperature: Spacecraft temperature (°C) from telemetry.
        signal_strength: Communication signal strength from telemetry.
        operational_status: Derived operational condition.
        warnings: Aggregated warning messages from rule evaluations.
        recommendations: Aggregated actionable recommendations.
    """

    satellite_id: UUID
    timestamp: datetime
    health_score: float
    battery_percentage: int
    temperature: float
    signal_strength: int
    operational_status: OperationalStatus
    warnings: list[str] = field(default_factory=list)
    recommendations: list[str] = field(default_factory=list)

    # -- Factory ----------------------------------------------------------

    @classmethod
    def from_evaluation(
        cls,
        *,
        satellite_id: UUID,
        timestamp: datetime,
        health_score: float,
        battery_percentage: int,
        temperature: float,
        signal_strength: int,
        operational_status: OperationalStatus,
        warnings: list[str] | None = None,
        recommendations: list[str] | None = None,
    ) -> DigitalTwinState:
        """Construct a ``DigitalTwinState`` from evaluation results.

        Provides a single, validated construction path with keyword-only
        arguments to prevent positional-argument ordering mistakes.

        Args:
            satellite_id: UUID of the satellite.
            timestamp: Telemetry timestamp.
            health_score: Normalised score (0–100).
            battery_percentage: Battery level.
            temperature: Temperature reading.
            signal_strength: Signal strength reading.
            operational_status: Derived operational status.
            warnings: Optional list of warning messages.
            recommendations: Optional list of recommendations.

        Returns:
            A fully constructed ``DigitalTwinState``.
        """
        return cls(
            satellite_id=satellite_id,
            timestamp=timestamp,
            health_score=health_score,
            battery_percentage=battery_percentage,
            temperature=temperature,
            signal_strength=signal_strength,
            operational_status=operational_status,
            warnings=warnings if warnings is not None else [],
            recommendations=recommendations if recommendations is not None else [],
        )
