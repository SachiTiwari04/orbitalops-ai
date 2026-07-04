"""Digital Twin service layer.

Orchestrates existing service-layer functions and the ``DigitalTwinEngine``
to produce a computed ``DigitalTwinState`` for a satellite.

This is the **only** module that bridges the database world (via existing
service functions) and the Digital Twin computation engine.  It never
touches SQLAlchemy, CRUD, or FastAPI directly.

Typical usage (from the API layer)::

    state = generate_digital_twin(db, satellite_id)
"""

from uuid import UUID

from app.database import DatabaseSession
from app.digital_twin import DigitalTwinEngine, DigitalTwinState
from app.services.satellite_service import get_satellite_record
from app.services.telemetry_service import get_latest_telemetry_record


# ---------------------------------------------------------------------------
# Service-level exceptions
# ---------------------------------------------------------------------------


class SatelliteNotFoundError(Exception):
    """Raised when the requested satellite does not exist."""


class TelemetryUnavailableError(Exception):
    """Raised when no telemetry is available for the satellite."""


# ---------------------------------------------------------------------------
# Module-level engine instance (stateless, safe to share)
# ---------------------------------------------------------------------------

_engine = DigitalTwinEngine()


# ---------------------------------------------------------------------------
# Public API
# ---------------------------------------------------------------------------


def generate_digital_twin(
    db: DatabaseSession, satellite_id: UUID
) -> DigitalTwinState:
    """Generate a Digital Twin state snapshot for a satellite.

    Loads the satellite and its latest telemetry via existing service-layer
    functions, validates that both exist, and delegates computation to the
    ``DigitalTwinEngine``.

    Args:
        db: SQLAlchemy database session (passed through to service functions).
        satellite_id: UUID of the satellite to evaluate.

    Returns:
        A ``DigitalTwinState`` representing the satellite's current computed
        operational condition.

    Raises:
        SatelliteNotFoundError: If no active satellite with the given ID exists.
        TelemetryUnavailableError: If the satellite has no telemetry records.
    """
    satellite = get_satellite_record(db, satellite_id)
    if satellite is None:
        raise SatelliteNotFoundError(
            f"Satellite {satellite_id} not found."
        )

    telemetry = get_latest_telemetry_record(db, satellite_id)
    if telemetry is None:
        raise TelemetryUnavailableError(
            f"No telemetry available for satellite {satellite_id}."
        )

    return _engine.generate_state(satellite, telemetry)
