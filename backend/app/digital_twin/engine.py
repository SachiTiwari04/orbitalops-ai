"""Digital Twin computation engine — central orchestrator.

``DigitalTwinEngine`` is the single entry point for generating a live
Digital Twin state.  It receives already-loaded ``Satellite`` and
``Telemetry`` domain objects, delegates health evaluation to
``HealthEvaluator``, runs the state through ``StateSimulator``, and
returns a fully constructed ``DigitalTwinState``.

The engine **never** communicates with SQLAlchemy, CRUD, FastAPI, or the
database.  It is a pure computation layer.

Typical usage::

    engine = DigitalTwinEngine()
    state = engine.generate_state(satellite, telemetry)
    print(state.health_score, state.operational_status)
"""

from __future__ import annotations

from typing import TYPE_CHECKING

from app.digital_twin.health import HealthEvaluator
from app.digital_twin.interfaces import HealthRule
from app.digital_twin.rules import (
    BatteryRule,
    PowerRule,
    SignalStrengthRule,
    TemperatureRule,
)
from app.digital_twin.simulator import StateSimulator
from app.digital_twin.state import DigitalTwinState

if TYPE_CHECKING:
    from collections.abc import Sequence

    from app.models.satellite import Satellite
    from app.models.telemetry import Telemetry


class DigitalTwinEngine:
    """Orchestrate the complete Digital Twin generation process.

    Responsibilities:
        1. Receive ``Satellite`` and ``Telemetry`` domain objects.
        2. Execute health rules via ``HealthEvaluator``.
        3. Aggregate rule results into a normalised health score.
        4. Construct a ``DigitalTwinState`` snapshot.
        5. Pass the state through ``StateSimulator`` (no-op in Sprint 5A).
        6. Return the completed state.

    The engine is designed for dependency injection: custom rules and a
    custom simulator can be supplied at construction time.  When omitted,
    sensible defaults are used.

    Args:
        rules: Optional sequence of ``HealthRule`` instances.  If ``None``,
            ``get_default_rules()`` is used.
        simulator: Optional ``StateSimulator``.  If ``None``, a default
            no-op simulator is created.

    Example::

        # Default configuration — all four rules, no-op simulator.
        engine = DigitalTwinEngine()

        # Custom rules for a specific evaluation scenario.
        engine = DigitalTwinEngine(rules=[BatteryRule(warn=20)])
    """

    def __init__(
        self,
        rules: Sequence[HealthRule] | None = None,
        simulator: StateSimulator | None = None,
    ) -> None:
        effective_rules = rules if rules is not None else self.get_default_rules()
        self._health_evaluator = HealthEvaluator(effective_rules)
        self._simulator = simulator if simulator is not None else StateSimulator()

    # -- Public API ---------------------------------------------------------

    def generate_state(
        self, satellite: Satellite, telemetry: Telemetry
    ) -> DigitalTwinState:
        """Generate a Digital Twin state snapshot.

        This is the primary entry point of the Digital Twin computation
        pipeline.  The method is **pure** — it produces no side effects and
        may be called concurrently with independent inputs.

        Args:
            satellite: An already-loaded ``Satellite`` domain object.
            telemetry: An already-loaded ``Telemetry`` domain object
                corresponding to the satellite.

        Returns:
            A ``DigitalTwinState`` representing the satellite's current
            computed operational condition.
        """
        evaluation = self._health_evaluator.evaluate(satellite, telemetry)

        state = DigitalTwinState.from_evaluation(
            satellite_id=satellite.id,
            timestamp=telemetry.timestamp,
            health_score=evaluation.health_score,
            battery_percentage=telemetry.battery,
            temperature=telemetry.temperature,
            signal_strength=telemetry.signal_strength,
            operational_status=evaluation.operational_status,
            warnings=evaluation.warnings,
            recommendations=evaluation.recommendations,
        )

        return self._simulator.project(state)

    # -- Defaults -----------------------------------------------------------

    @staticmethod
    def get_default_rules() -> list[HealthRule]:
        """Return the standard set of health-evaluation rules.

        The default rule set covers the four core subsystems:
            * **Battery** — charge level monitoring.
            * **Temperature** — thermal envelope compliance.
            * **Signal Strength** — communication link quality.
            * **Power** — voltage × current power output.

        Returns:
            A list of ``HealthRule`` instances with default thresholds.
        """
        return [
            BatteryRule(),
            TemperatureRule(),
            SignalStrengthRule(),
            PowerRule(),
        ]
