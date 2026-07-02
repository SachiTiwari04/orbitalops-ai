from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status

from app.database import DatabaseSession, get_db
from app.schemas.telemetry import TelemetryCreate, TelemetryResponse
from app.services.telemetry_service import (
    create_telemetry_record,
    delete_telemetry_record,
    get_latest_telemetry_record,
    get_telemetry_record,
    get_telemetry_records_history,
)


router = APIRouter(prefix="/telemetry", tags=["Telemetry"])


@router.post(
    "",
    response_model=TelemetryResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_telemetry(
    telemetry_data: TelemetryCreate,
    db: DatabaseSession = Depends(get_db),
) -> TelemetryResponse:
    telemetry = create_telemetry_record(db, telemetry_data)
    return TelemetryResponse.model_validate(telemetry)


@router.get(
    "/latest/{satellite_id}",
    response_model=TelemetryResponse,
)
def read_latest_telemetry(
    satellite_id: UUID,
    db: DatabaseSession = Depends(get_db),
) -> TelemetryResponse:
    telemetry = get_latest_telemetry_record(db, satellite_id)
    if telemetry is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Telemetry not found.",
        )
    return TelemetryResponse.model_validate(telemetry)


@router.get(
    "/history/{satellite_id}",
    response_model=list[TelemetryResponse],
)
def read_telemetry_history(
    satellite_id: UUID,
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=100, ge=1, le=1000),
    db: DatabaseSession = Depends(get_db),
) -> list[TelemetryResponse]:
    telemetry_history = get_telemetry_records_history(
        db, satellite_id, skip=skip, limit=limit
    )
    return [
        TelemetryResponse.model_validate(telemetry)
        for telemetry in telemetry_history
    ]


@router.get(
    "/{telemetry_id}",
    response_model=TelemetryResponse,
)
def read_telemetry(
    telemetry_id: UUID,
    db: DatabaseSession = Depends(get_db),
) -> TelemetryResponse:
    telemetry = get_telemetry_record(db, telemetry_id)
    if telemetry is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Telemetry not found.",
        )
    return TelemetryResponse.model_validate(telemetry)


@router.delete(
    "/{telemetry_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_telemetry(
    telemetry_id: UUID,
    db: DatabaseSession = Depends(get_db),
) -> Response:
    deleted = delete_telemetry_record(db, telemetry_id)
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Telemetry not found.",
        )
    return Response(status_code=status.HTTP_204_NO_CONTENT)
