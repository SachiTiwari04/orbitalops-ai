"""Digital Twin API router.

Exposes REST endpoints for consuming the Digital Twin computation engine.
The digital twin is a computed, read-only resource; therefore, no
Create, Update, or Delete endpoints exist.
"""

from dataclasses import asdict
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status

from app.database import DatabaseSession, get_db
from app.schemas.digital_twin import (
    DigitalTwinHealthResponse,
    DigitalTwinResponse,
    DigitalTwinSummaryResponse,
)
from app.services.digital_twin_service import (
    SatelliteNotFoundError,
    TelemetryUnavailableError,
    generate_digital_twin,
)


router = APIRouter(prefix="/digital-twin", tags=["Digital Twin"])


@router.get(
    "/{satellite_id}",
    response_model=DigitalTwinResponse,
    summary="Get complete digital twin",
    description="Returns the full computed operational snapshot of a satellite.",
    response_description="The complete Digital Twin state.",
)
def read_digital_twin(
    satellite_id: UUID,
    db: DatabaseSession = Depends(get_db),
) -> DigitalTwinResponse:
    try:
        state = generate_digital_twin(db, satellite_id)
    except SatelliteNotFoundError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Satellite not found.",
        )
    except TelemetryUnavailableError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No telemetry available for this satellite.",
        )
    
    return DigitalTwinResponse.model_validate(asdict(state))


@router.get(
    "/{satellite_id}/health",
    response_model=DigitalTwinHealthResponse,
    summary="Get digital twin health assessment",
    description="Returns only health-related computation data (score, status, warnings, recommendations).",
    response_description="The health subset of the Digital Twin state.",
)
def read_digital_twin_health(
    satellite_id: UUID,
    db: DatabaseSession = Depends(get_db),
) -> DigitalTwinHealthResponse:
    try:
        state = generate_digital_twin(db, satellite_id)
    except SatelliteNotFoundError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Satellite not found.",
        )
    except TelemetryUnavailableError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No telemetry available for this satellite.",
        )
    
    return DigitalTwinHealthResponse.model_validate(asdict(state))


@router.get(
    "/{satellite_id}/summary",
    response_model=DigitalTwinSummaryResponse,
    summary="Get digital twin dashboard summary",
    description="Returns a lightweight summary of the digital twin suitable for monitoring dashboards.",
    response_description="The summary subset of the Digital Twin state.",
)
def read_digital_twin_summary(
    satellite_id: UUID,
    db: DatabaseSession = Depends(get_db),
) -> DigitalTwinSummaryResponse:
    try:
        state = generate_digital_twin(db, satellite_id)
    except SatelliteNotFoundError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Satellite not found.",
        )
    except TelemetryUnavailableError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No telemetry available for this satellite.",
        )
    
    state_dict = asdict(state)
    state_dict["warning_count"] = len(state.warnings)
    state_dict["recommendation_count"] = len(state.recommendations)
    state_dict["last_updated"] = state.timestamp
    
    return DigitalTwinSummaryResponse.model_validate(state_dict)
