from datetime import datetime
from uuid import UUID

from app.crud.telemetry import (
    count_telemetry_for_satellite,
    create_telemetry,
    delete_telemetry,
    get_latest_telemetry,
    get_latest_telemetry_records,
    get_telemetry_by_id,
    get_telemetry_history,
)
from app.database import DatabaseSession
from app.models.telemetry import HealthStatus, Telemetry
from app.schemas.telemetry import TelemetryCreate


def create_telemetry_record(
    db: DatabaseSession, telemetry_data: TelemetryCreate
) -> Telemetry:
    """Create a telemetry persistence model from a validated API payload."""
    telemetry = Telemetry(**telemetry_data.model_dump(exclude_none=True))
    return create_telemetry(db, telemetry)


def get_telemetry_record(
    db: DatabaseSession, telemetry_id: UUID
) -> Telemetry | None:
    return get_telemetry_by_id(db, telemetry_id)


def get_latest_telemetry_record(
    db: DatabaseSession, satellite_id: UUID
) -> Telemetry | None:
    return get_latest_telemetry(db, satellite_id)


def get_latest_telemetry_records_for_satellite(
    db: DatabaseSession,
    satellite_id: UUID,
    limit: int = 10,
    health_status: HealthStatus | None = None,
) -> list[Telemetry]:
    return get_latest_telemetry_records(
        db, satellite_id, limit=limit, health_status=health_status
    )


def get_telemetry_records_history(
    db: DatabaseSession,
    satellite_id: UUID,
    skip: int = 0,
    limit: int = 100,
    start_time: datetime | None = None,
    end_time: datetime | None = None,
    health_status: HealthStatus | None = None,
) -> list[Telemetry]:
    return get_telemetry_history(
        db,
        satellite_id,
        skip=skip,
        limit=limit,
        start_time=start_time,
        end_time=end_time,
        health_status=health_status,
    )


def count_telemetry_records_for_satellite(
    db: DatabaseSession,
    satellite_id: UUID,
    start_time: datetime | None = None,
    end_time: datetime | None = None,
    health_status: HealthStatus | None = None,
) -> int:
    return count_telemetry_for_satellite(
        db,
        satellite_id,
        start_time=start_time,
        end_time=end_time,
        health_status=health_status,
    )


def delete_telemetry_record(db: DatabaseSession, telemetry_id: UUID) -> bool:
    return delete_telemetry(db, telemetry_id)
