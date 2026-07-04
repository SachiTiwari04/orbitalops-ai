from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.exc import IntegrityError

from app.database import DatabaseSession, get_db
from app.models.ground_station import FrequencyBand, GroundStationStatus
from app.schemas.ground_station import (
    GroundStationCreate,
    GroundStationResponse,
    GroundStationUpdate,
)
from app.services.ground_station_service import (
    archive_ground_station_record,
    create_ground_station_record,
    get_ground_station_record,
    get_ground_station_record_by_code,
    list_ground_station_records,
    update_ground_station_record,
)


router = APIRouter(prefix="/ground-stations", tags=["Ground Stations"])


def _ensure_unique_active_code(
    db: DatabaseSession, code: str, ground_station_id: UUID | None = None
) -> None:
    existing = get_ground_station_record_by_code(db, code)
    if existing is not None and existing.id != ground_station_id:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An active ground station with this code already exists.",
        )


@router.post(
    "",
    response_model=GroundStationResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create ground station",
    description="Create persistent ground station infrastructure metadata.",
    response_description="The created ground station metadata record.",
)
def create_ground_station(
    ground_station_data: GroundStationCreate,
    db: DatabaseSession = Depends(get_db),
) -> GroundStationResponse:
    _ensure_unique_active_code(db, ground_station_data.code)
    try:
        ground_station = create_ground_station_record(db, ground_station_data)
    except IntegrityError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Ground station identity fields must be unique.",
        ) from exc
    return GroundStationResponse.model_validate(ground_station)


@router.get(
    "",
    response_model=list[GroundStationResponse],
    summary="List ground stations",
    description="Return paginated ground station metadata records.",
    response_description="Ground station metadata records ordered by name.",
)
def read_ground_stations(
    organization: str | None = Query(default=None),
    country: str | None = Query(default=None),
    status: GroundStationStatus | None = Query(default=None),
    frequency_band: FrequencyBand | None = Query(default=None),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=100, ge=1, le=1000),
    include_archived: bool = Query(default=False),
    db: DatabaseSession = Depends(get_db),
) -> list[GroundStationResponse]:
    ground_stations = list_ground_station_records(
        db,
        organization=organization,
        country=country,
        status=status,
        frequency_band=frequency_band,
        skip=skip,
        limit=limit,
        include_archived=include_archived,
    )
    return [GroundStationResponse.model_validate(gs) for gs in ground_stations]


@router.get(
    "/code/{code}",
    response_model=GroundStationResponse,
    summary="Get ground station by code",
    description="Return one active ground station metadata record by its code.",
    response_description="The requested ground station metadata record.",
)
def read_ground_station_by_code(
    code: str,
    db: DatabaseSession = Depends(get_db),
) -> GroundStationResponse:
    ground_station = get_ground_station_record_by_code(db, code.upper())
    if ground_station is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ground station not found.",
        )
    return GroundStationResponse.model_validate(ground_station)


@router.get(
    "/{ground_station_id}",
    response_model=GroundStationResponse,
    summary="Get ground station by ID",
    description="Return one active ground station metadata record by its identifier.",
    response_description="The requested ground station metadata record.",
)
def read_ground_station(
    ground_station_id: UUID,
    db: DatabaseSession = Depends(get_db),
) -> GroundStationResponse:
    ground_station = get_ground_station_record(db, ground_station_id)
    if ground_station is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ground station not found.",
        )
    return GroundStationResponse.model_validate(ground_station)


@router.put(
    "/{ground_station_id}",
    response_model=GroundStationResponse,
    summary="Update ground station",
    description="Update active ground station metadata.",
    response_description="The updated ground station metadata record.",
)
def update_ground_station(
    ground_station_id: UUID,
    ground_station_data: GroundStationUpdate,
    db: DatabaseSession = Depends(get_db),
) -> GroundStationResponse:
    ground_station = get_ground_station_record(db, ground_station_id)
    if ground_station is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ground station not found.",
        )
    if ground_station_data.code is not None:
        _ensure_unique_active_code(db, ground_station_data.code, ground_station_id=ground_station_id)
    try:
        updated_ground_station = update_ground_station_record(db, ground_station, ground_station_data)
    except IntegrityError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Ground station identity fields must be unique.",
        ) from exc
    return GroundStationResponse.model_validate(updated_ground_station)


@router.delete(
    "/{ground_station_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Archive ground station",
    description="Soft delete a ground station by setting deleted_at. No hard deletion occurs.",
    response_description="Ground station archived successfully.",
)
def delete_ground_station(
    ground_station_id: UUID,
    db: DatabaseSession = Depends(get_db),
) -> Response:
    archived = archive_ground_station_record(db, ground_station_id)
    if archived is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ground station not found.",
        )
    return Response(status_code=status.HTTP_204_NO_CONTENT)
