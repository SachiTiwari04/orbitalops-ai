"""Lightweight state simulator stub for the Digital Twin engine.

Sprint 5A delivers a **no-op pass-through** — the ``project`` method
returns the state unchanged.  This module exists as a documented extension
point for Sprint 6+ state projection features.

Future extension points (NOT implemented in this sprint):
    * ``project(state, horizon_seconds)`` — evolve state forward in time.
    * ``predict_battery_depletion(state)`` — estimate time to battery
      exhaustion based on current drain rate.
    * ``simulate_maneuver(state, delta_v)`` — predict post-maneuver state.

Constraints:
    * Do **not** introduce orbital mechanics or aerospace libraries.
    * Do **not** persist simulation results.
    * All simulation logic must remain a pure computation.
"""

from __future__ import annotations

from app.digital_twin.state import DigitalTwinState


class StateSimulator:
    """Stub simulator for future state evolution.

    In Sprint 5A this is a transparent pass-through.  The ``project`` method
    simply returns its input unmodified, preserving the call-site contract
    for ``DigitalTwinEngine`` so that future simulation logic can be added
    without changing the engine's orchestration flow.
    """

    def project(self, state: DigitalTwinState) -> DigitalTwinState:
        """Return *state* unchanged.

        Future implementations will evolve the state forward in time using
        telemetry trends and predictive models.

        Args:
            state: The current ``DigitalTwinState`` snapshot.

        Returns:
            The same ``DigitalTwinState`` instance (identity in Sprint 5A).
        """
        return state
