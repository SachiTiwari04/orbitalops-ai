from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.telemetry import Telemetry


def create_telemetry(db: Session, telemetry: Telemetry) -> Telemetry:
    """Persist telemetry and return the refreshed model.

    Parameters:
        db: SQLAlchemy database session.
        telemetry: Telemetry model to persist.

    Returns:
        The created and refreshed Telemetry model.
    """
    db.add(telemetry)
    try:
        db.commit()
    except Exception:
        db.rollback()
        raise
    db.refresh(telemetry)
    return telemetry


def get_telemetry_by_id(db: Session, telemetry_id: UUID) -> Telemetry | None:
    """Retrieve telemetry by ID.

    Parameters:
        db: SQLAlchemy database session.
        telemetry_id: Telemetry UUID primary key.

    Returns:
        The matching Telemetry model, or None when not found.
    """
    return db.get(Telemetry, telemetry_id)


def get_latest_telemetry(db: Session, satellite_id: UUID) -> Telemetry | None:
    """Retrieve the latest telemetry for a satellite.

    Parameters:
        db: SQLAlchemy database session.
        satellite_id: Satellite UUID to filter telemetry records.

    Returns:
        The newest Telemetry model for the satellite, or None when absent.
    """
    statement = (
        select(Telemetry)
        .where(Telemetry.satellite_id == satellite_id)
        .order_by(Telemetry.timestamp.desc())
        .limit(1)
    )
    return db.execute(statement).scalar_one_or_none()


def get_telemetry_history(
    db: Session,
    satellite_id: UUID,
    skip: int = 0,
    limit: int = 100,
) -> list[Telemetry]:
    """Retrieve paginated telemetry history for a satellite.

    Parameters:
        db: SQLAlchemy database session.
        satellite_id: Satellite UUID to filter telemetry records.
        skip: Number of records to skip.
        limit: Maximum number of records to return.

    Returns:
        A list of Telemetry models ordered by newest timestamp first.
    """
    statement = (
        select(Telemetry)
        .where(Telemetry.satellite_id == satellite_id)
        .order_by(Telemetry.timestamp.desc())
        .offset(skip)
        .limit(limit)
    )
    return db.execute(statement).scalars().all()


def delete_telemetry(db: Session, telemetry_id: UUID) -> bool:
    """Delete telemetry by ID.

    Parameters:
        db: SQLAlchemy database session.
        telemetry_id: Telemetry UUID primary key.

    Returns:
        True when a record was deleted, otherwise False.
    """
    telemetry = get_telemetry_by_id(db, telemetry_id)
    if telemetry is None:
        return False

    db.delete(telemetry)
    try:
        db.commit()
    except Exception:
        db.rollback()
        raise
    return True
