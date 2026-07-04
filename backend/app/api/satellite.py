from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.exc import IntegrityError

from app.database import DatabaseSession, get_db
from app.schemas.satellite import SatelliteCreate, SatelliteResponse, SatelliteUpdate
from app.services.satellite_service import (
    archive_satellite_record,
    create_satellite_record,
    get_satellite_record,
    get_satellite_record_by_name,
    list_satellite_records,
    update_satellite_record,
)


router = APIRouter(prefix="/satellites", tags=["Satellites"])


def _ensure_unique_active_name(
    db: DatabaseSession, name: str, satellite_id: UUID | None = None
) -> None:
    existing = get_satellite_record_by_name(db, name)
    if existing is not None and existing.id != satellite_id:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An active satellite with this name already exists.",
        )


@router.post(
    "",
    response_model=SatelliteResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create satellite",
    description="Create persistent satellite metadata. Telemetry remains separate.",
    response_description="The created satellite metadata record.",
)
def create_satellite(
    satellite_data: SatelliteCreate,
    db: DatabaseSession = Depends(get_db),
) -> SatelliteResponse:
    _ensure_unique_active_name(db, satellite_data.name)
    try:
        satellite = create_satellite_record(db, satellite_data)
    except IntegrityError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Satellite identity fields must be unique.",
        ) from exc
    return SatelliteResponse.model_validate(satellite)


@router.get(
    "",
    response_model=list[SatelliteResponse],
    summary="List satellites",
    description="Return paginated satellite metadata records.",
    response_description="Satellite metadata records ordered by name.",
)
def read_satellites(
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=100, ge=1, le=1000),
    include_archived: bool = Query(default=False),
    db: DatabaseSession = Depends(get_db),
) -> list[SatelliteResponse]:
    satellites = list_satellite_records(
        db,
        skip=skip,
        limit=limit,
        include_archived=include_archived,
    )
    return [SatelliteResponse.model_validate(satellite) for satellite in satellites]


@router.get(
    "/name/{name}",
    response_model=SatelliteResponse,
    summary="Get satellite by name",
    description="Return one active satellite metadata record by its name.",
    response_description="The requested satellite metadata record.",
)
def read_satellite_by_name(
    name: str,
    db: DatabaseSession = Depends(get_db),
) -> SatelliteResponse:
    satellite = get_satellite_record_by_name(db, name)
    if satellite is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Satellite not found.",
        )
    return SatelliteResponse.model_validate(satellite)


@router.get(
    "/{satellite_id}",
    response_model=SatelliteResponse,
    summary="Get satellite by ID",
    description="Return one active satellite metadata record by its identifier.",
    response_description="The requested satellite metadata record.",
)
def read_satellite(
    satellite_id: UUID,
    db: DatabaseSession = Depends(get_db),
) -> SatelliteResponse:
    satellite = get_satellite_record(db, satellite_id)
    if satellite is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Satellite not found.",
        )
    return SatelliteResponse.model_validate(satellite)


@router.put(
    "/{satellite_id}",
    response_model=SatelliteResponse,
    summary="Update satellite",
    description="Update active satellite metadata without touching telemetry.",
    response_description="The updated satellite metadata record.",
)
def update_satellite(
    satellite_id: UUID,
    satellite_data: SatelliteUpdate,
    db: DatabaseSession = Depends(get_db),
) -> SatelliteResponse:
    satellite = get_satellite_record(db, satellite_id)
    if satellite is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Satellite not found.",
        )
    if satellite_data.name is not None:
        _ensure_unique_active_name(db, satellite_data.name, satellite_id=satellite_id)
    try:
        updated_satellite = update_satellite_record(db, satellite, satellite_data)
    except IntegrityError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Satellite identity fields must be unique.",
        ) from exc
    return SatelliteResponse.model_validate(updated_satellite)


@router.delete(
    "/{satellite_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Archive satellite",
    description="Soft delete a satellite by setting deleted_at. No hard deletion occurs.",
    response_description="Satellite archived successfully.",
)
def delete_satellite(
    satellite_id: UUID,
    db: DatabaseSession = Depends(get_db),
) -> Response:
    archived = archive_satellite_record(db, satellite_id)
    if archived is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Satellite not found.",
        )
    return Response(status_code=status.HTTP_204_NO_CONTENT)
