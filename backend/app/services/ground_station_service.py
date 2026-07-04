from uuid import UUID

from app.crud.ground_station import (
    archive_ground_station,
    create_ground_station,
    get_ground_station_by_code,
    get_ground_station_by_id,
    list_ground_stations,
    update_ground_station,
)
from app.database import DatabaseSession
from app.models.ground_station import FrequencyBand, GroundStation, GroundStationStatus
from app.schemas.ground_station import GroundStationCreate, GroundStationUpdate


def create_ground_station_record(
    db: DatabaseSession, ground_station_data: GroundStationCreate
) -> GroundStation:
    ground_station = GroundStation(**ground_station_data.model_dump())
    return create_ground_station(db, ground_station)


def get_ground_station_record(
    db: DatabaseSession, ground_station_id: UUID, include_archived: bool = False
) -> GroundStation | None:
    return get_ground_station_by_id(db, ground_station_id, include_archived=include_archived)


def get_ground_station_record_by_code(
    db: DatabaseSession, code: str, include_archived: bool = False
) -> GroundStation | None:
    return get_ground_station_by_code(db, code, include_archived=include_archived)


def list_ground_station_records(
    db: DatabaseSession,
    organization: str | None = None,
    country: str | None = None,
    status: GroundStationStatus | None = None,
    frequency_band: FrequencyBand | None = None,
    skip: int = 0,
    limit: int = 100,
    include_archived: bool = False,
) -> list[GroundStation]:
    return list_ground_stations(
        db,
        organization=organization,
        country=country,
        status=status,
        frequency_band=frequency_band,
        skip=skip,
        limit=limit,
        include_archived=include_archived,
    )


def update_ground_station_record(
    db: DatabaseSession,
    ground_station: GroundStation,
    ground_station_data: GroundStationUpdate,
) -> GroundStation:
    update_data = ground_station_data.model_dump(exclude_unset=True)
    return update_ground_station(db, ground_station, update_data)


def archive_ground_station_record(
    db: DatabaseSession, ground_station_id: UUID
) -> GroundStation | None:
    return archive_ground_station(db, ground_station_id)
