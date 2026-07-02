from datetime import datetime
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status

from app.database import DatabaseSession, get_db
from app.models.telemetry import HealthStatus
from app.schemas.telemetry import (
    TelemetryCountResponse,
    TelemetryCreate,
    TelemetryResponse,
)
from app.services.telemetry_service import (
    count_telemetry_records_for_satellite,
    create_telemetry_record,
    delete_telemetry_record,
    get_latest_telemetry_records_for_satellite,
    get_latest_telemetry_record,
    get_telemetry_record,
    get_telemetry_records_history,
)


router = APIRouter(prefix="/telemetry", tags=["Telemetry"])


def _ensure_valid_time_range(
    start_time: datetime | None, end_time: datetime | None
) -> None:
    if start_time is not None and end_time is not None and start_time > end_time:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="start_time must be earlier than or equal to end_time.",
        )


@router.post(
    "",
    response_model=TelemetryResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create telemetry",
    description="Persist a validated telemetry sample for a satellite.",
    response_description="The created telemetry record.",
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
    summary="Get latest telemetry",
    description="Return the newest telemetry record for a satellite.",
    response_description="The newest telemetry record for the satellite.",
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
    "/satellites/{satellite_id}/latest",
    response_model=list[TelemetryResponse],
    summary="Get latest telemetry records",
    description=(
        "Return the most recent telemetry records for a satellite, optionally "
        "filtered by health status."
    ),
    response_description="Telemetry records ordered by newest timestamp first.",
)
def read_latest_telemetry_records(
    satellite_id: UUID,
    limit: int = Query(default=10, ge=1, le=100),
    health_status: HealthStatus | None = Query(default=None),
    db: DatabaseSession = Depends(get_db),
) -> list[TelemetryResponse]:
    telemetry_records = get_latest_telemetry_records_for_satellite(
        db, satellite_id, limit=limit, health_status=health_status
    )
    return [
        TelemetryResponse.model_validate(telemetry)
        for telemetry in telemetry_records
    ]


@router.get(
    "/satellites/{satellite_id}/history",
    response_model=list[TelemetryResponse],
    summary="Get telemetry history",
    description=(
        "Return paginated telemetry history for a satellite with optional "
        "time range and health status filters."
    ),
    response_description="Telemetry records ordered by newest timestamp first.",
)
def read_satellite_telemetry_history(
    satellite_id: UUID,
    start_time: datetime | None = Query(default=None),
    end_time: datetime | None = Query(default=None),
    health_status: HealthStatus | None = Query(default=None),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=100, ge=1, le=1000),
    db: DatabaseSession = Depends(get_db),
) -> list[TelemetryResponse]:
    _ensure_valid_time_range(start_time, end_time)
    telemetry_history = get_telemetry_records_history(
        db,
        satellite_id,
        skip=skip,
        limit=limit,
        start_time=start_time,
        end_time=end_time,
        health_status=health_status,
    )
    return [
        TelemetryResponse.model_validate(telemetry)
        for telemetry in telemetry_history
    ]


@router.get(
    "/satellites/{satellite_id}/count",
    response_model=TelemetryCountResponse,
    summary="Count telemetry records",
    description=(
        "Count telemetry records for a satellite with optional time range and "
        "health status filters."
    ),
    response_description="Telemetry count for the satellite and filters.",
)
def read_satellite_telemetry_count(
    satellite_id: UUID,
    start_time: datetime | None = Query(default=None),
    end_time: datetime | None = Query(default=None),
    health_status: HealthStatus | None = Query(default=None),
    db: DatabaseSession = Depends(get_db),
) -> TelemetryCountResponse:
    _ensure_valid_time_range(start_time, end_time)
    count = count_telemetry_records_for_satellite(
        db,
        satellite_id,
        start_time=start_time,
        end_time=end_time,
        health_status=health_status,
    )
    return TelemetryCountResponse(satellite_id=satellite_id, count=count)


@router.get(
    "/history/{satellite_id}",
    response_model=list[TelemetryResponse],
    summary="Get telemetry history",
    description=(
        "Return paginated telemetry history for a satellite. This legacy route "
        "also supports the newer time range and health status filters."
    ),
    response_description="Telemetry records ordered by newest timestamp first.",
)
def read_telemetry_history(
    satellite_id: UUID,
    start_time: datetime | None = Query(default=None),
    end_time: datetime | None = Query(default=None),
    health_status: HealthStatus | None = Query(default=None),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=100, ge=1, le=1000),
    db: DatabaseSession = Depends(get_db),
) -> list[TelemetryResponse]:
    _ensure_valid_time_range(start_time, end_time)
    telemetry_history = get_telemetry_records_history(
        db,
        satellite_id,
        skip=skip,
        limit=limit,
        start_time=start_time,
        end_time=end_time,
        health_status=health_status,
    )
    return [
        TelemetryResponse.model_validate(telemetry)
        for telemetry in telemetry_history
    ]


@router.get(
    "/{telemetry_id}",
    response_model=TelemetryResponse,
    summary="Get telemetry by ID",
    description="Return one telemetry record by its telemetry identifier.",
    response_description="The requested telemetry record.",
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
    summary="Delete telemetry",
    description="Delete one telemetry record by its telemetry identifier.",
    response_description="Telemetry deleted successfully.",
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
