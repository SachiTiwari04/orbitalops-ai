from uuid import UUID

from app.crud.satellite import (
    archive_satellite,
    create_satellite,
    get_satellite_by_id,
    get_satellite_by_name,
    list_satellites,
    update_satellite,
)
from app.database import DatabaseSession
from app.models.satellite import Satellite
from app.schemas.satellite import SatelliteCreate, SatelliteUpdate


def create_satellite_record(
    db: DatabaseSession, satellite_data: SatelliteCreate
) -> Satellite:
    satellite = Satellite(**satellite_data.model_dump())
    return create_satellite(db, satellite)


def get_satellite_record(
    db: DatabaseSession, satellite_id: UUID, include_archived: bool = False
) -> Satellite | None:
    return get_satellite_by_id(db, satellite_id, include_archived=include_archived)


def get_satellite_record_by_name(
    db: DatabaseSession, name: str, include_archived: bool = False
) -> Satellite | None:
    return get_satellite_by_name(db, name, include_archived=include_archived)


def list_satellite_records(
    db: DatabaseSession,
    skip: int = 0,
    limit: int = 100,
    include_archived: bool = False,
) -> list[Satellite]:
    return list_satellites(
        db,
        skip=skip,
        limit=limit,
        include_archived=include_archived,
    )


def update_satellite_record(
    db: DatabaseSession,
    satellite: Satellite,
    satellite_data: SatelliteUpdate,
) -> Satellite:
    update_data = satellite_data.model_dump(exclude_unset=True)
    return update_satellite(db, satellite, update_data)


def archive_satellite_record(
    db: DatabaseSession, satellite_id: UUID
) -> Satellite | None:
    return archive_satellite(db, satellite_id)
