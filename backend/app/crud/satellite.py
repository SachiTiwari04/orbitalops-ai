from datetime import UTC, datetime
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.satellite import Satellite


def create_satellite(db: Session, satellite: Satellite) -> Satellite:
    db.add(satellite)
    try:
        db.commit()
    except Exception:
        db.rollback()
        raise
    db.refresh(satellite)
    return satellite


def get_satellite_by_id(
    db: Session, satellite_id: UUID, include_archived: bool = False
) -> Satellite | None:
    statement = select(Satellite).where(Satellite.id == satellite_id)
    if not include_archived:
        statement = statement.where(Satellite.deleted_at.is_(None))
    return db.execute(statement).scalar_one_or_none()


def get_satellite_by_name(
    db: Session, name: str, include_archived: bool = False
) -> Satellite | None:
    statement = select(Satellite).where(Satellite.name == name)
    if not include_archived:
        statement = statement.where(Satellite.deleted_at.is_(None))
    return db.execute(statement).scalar_one_or_none()


def list_satellites(
    db: Session,
    skip: int = 0,
    limit: int = 100,
    include_archived: bool = False,
) -> list[Satellite]:
    statement = select(Satellite)
    if not include_archived:
        statement = statement.where(Satellite.deleted_at.is_(None))
    statement = statement.order_by(Satellite.name.asc()).offset(skip).limit(limit)
    return db.execute(statement).scalars().all()


def update_satellite(
    db: Session, satellite: Satellite, update_data: dict[str, object]
) -> Satellite:
    for field, value in update_data.items():
        setattr(satellite, field, value)
    try:
        db.commit()
    except Exception:
        db.rollback()
        raise
    db.refresh(satellite)
    return satellite


def archive_satellite(db: Session, satellite_id: UUID) -> Satellite | None:
    satellite = get_satellite_by_id(db, satellite_id)
    if satellite is None:
        return None

    satellite.deleted_at = datetime.now(UTC)
    try:
        db.commit()
    except Exception:
        db.rollback()
        raise
    db.refresh(satellite)
    return satellite
