from datetime import UTC, datetime
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.ground_station import FrequencyBand, GroundStation, GroundStationStatus


def create_ground_station(db: Session, ground_station: GroundStation) -> GroundStation:
    db.add(ground_station)
    try:
        db.commit()
    except Exception:
        db.rollback()
        raise
    db.refresh(ground_station)
    return ground_station


def get_ground_station_by_id(
    db: Session, ground_station_id: UUID, include_archived: bool = False
) -> GroundStation | None:
    statement = select(GroundStation).where(GroundStation.id == ground_station_id)
    if not include_archived:
        statement = statement.where(GroundStation.deleted_at.is_(None))
    return db.execute(statement).scalar_one_or_none()


def get_ground_station_by_code(
    db: Session, code: str, include_archived: bool = False
) -> GroundStation | None:
    statement = select(GroundStation).where(GroundStation.code == code)
    if not include_archived:
        statement = statement.where(GroundStation.deleted_at.is_(None))
    return db.execute(statement).scalar_one_or_none()


def list_ground_stations(
    db: Session,
    organization: str | None = None,
    country: str | None = None,
    status: GroundStationStatus | None = None,
    frequency_band: FrequencyBand | None = None,
    skip: int = 0,
    limit: int = 100,
    include_archived: bool = False,
) -> list[GroundStation]:
    statement = select(GroundStation)
    
    if organization is not None:
        statement = statement.where(GroundStation.organization == organization)
    if country is not None:
        statement = statement.where(GroundStation.country == country)
    if status is not None:
        statement = statement.where(GroundStation.status == status)
    if frequency_band is not None:
        statement = statement.where(GroundStation.frequency_band == frequency_band)

    if not include_archived:
        statement = statement.where(GroundStation.deleted_at.is_(None))
        
    statement = statement.order_by(GroundStation.name.asc()).offset(skip).limit(limit)
    return list(db.execute(statement).scalars().all())


def update_ground_station(
    db: Session, ground_station: GroundStation, update_data: dict[str, object]
) -> GroundStation:
    for field, value in update_data.items():
        setattr(ground_station, field, value)
    try:
        db.commit()
    except Exception:
        db.rollback()
        raise
    db.refresh(ground_station)
    return ground_station


def archive_ground_station(db: Session, ground_station_id: UUID) -> GroundStation | None:
    ground_station = get_ground_station_by_id(db, ground_station_id)
    if ground_station is None:
        return None

    ground_station.deleted_at = datetime.now(UTC)
    try:
        db.commit()
    except Exception:
        db.rollback()
        raise
    db.refresh(ground_station)
    return ground_station
