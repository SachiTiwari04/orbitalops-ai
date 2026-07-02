from datetime import datetime
from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.telemetry import HealthStatus, Telemetry


def _telemetry_filters(
    satellite_id: UUID,
    start_time: datetime | None = None,
    end_time: datetime | None = None,
    health_status: HealthStatus | None = None,
) -> list[object]:
    filters: list[object] = [Telemetry.satellite_id == satellite_id]
    if start_time is not None:
        filters.append(Telemetry.timestamp >= start_time)
    if end_time is not None:
        filters.append(Telemetry.timestamp <= end_time)
    if health_status is not None:
        filters.append(Telemetry.health_status == health_status)
    return filters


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


def get_latest_telemetry_records(
    db: Session,
    satellite_id: UUID,
    limit: int = 10,
    health_status: HealthStatus | None = None,
) -> list[Telemetry]:
    """Retrieve the most recent telemetry records for a satellite."""
    statement = (
        select(Telemetry)
        .where(*_telemetry_filters(satellite_id, health_status=health_status))
        .order_by(Telemetry.timestamp.desc())
        .limit(limit)
    )
    return db.execute(statement).scalars().all()


def get_telemetry_history(
    db: Session,
    satellite_id: UUID,
    skip: int = 0,
    limit: int = 100,
    start_time: datetime | None = None,
    end_time: datetime | None = None,
    health_status: HealthStatus | None = None,
) -> list[Telemetry]:
    """Retrieve paginated telemetry history for a satellite.

    Parameters:
        db: SQLAlchemy database session.
        satellite_id: Satellite UUID to filter telemetry records.
        skip: Number of records to skip.
        limit: Maximum number of records to return.
        start_time: Earliest timestamp to include.
        end_time: Latest timestamp to include.
        health_status: Optional health status filter.

    Returns:
        A list of Telemetry models ordered by newest timestamp first.
    """
    statement = (
        select(Telemetry)
        .where(
            *_telemetry_filters(
                satellite_id,
                start_time=start_time,
                end_time=end_time,
                health_status=health_status,
            )
        )
        .order_by(Telemetry.timestamp.desc())
        .offset(skip)
        .limit(limit)
    )
    return db.execute(statement).scalars().all()


def count_telemetry_for_satellite(
    db: Session,
    satellite_id: UUID,
    start_time: datetime | None = None,
    end_time: datetime | None = None,
    health_status: HealthStatus | None = None,
) -> int:
    """Count telemetry records for a satellite using the active filters."""
    statement = select(func.count()).select_from(Telemetry).where(
        *_telemetry_filters(
            satellite_id,
            start_time=start_time,
            end_time=end_time,
            health_status=health_status,
        )
    )
    return int(db.execute(statement).scalar_one())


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
