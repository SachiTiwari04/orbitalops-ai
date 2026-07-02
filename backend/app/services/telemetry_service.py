from uuid import UUID

from app.crud.telemetry import (
    create_telemetry,
    delete_telemetry,
    get_latest_telemetry,
    get_telemetry_by_id,
    get_telemetry_history,
)
from app.database import DatabaseSession
from app.models.telemetry import Telemetry
from app.schemas.telemetry import TelemetryCreate


def create_telemetry_record(
    db: DatabaseSession, telemetry_data: TelemetryCreate
) -> Telemetry:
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


def get_telemetry_records_history(
    db: DatabaseSession,
    satellite_id: UUID,
    skip: int = 0,
    limit: int = 100,
) -> list[Telemetry]:
    return get_telemetry_history(db, satellite_id, skip=skip, limit=limit)


def delete_telemetry_record(db: DatabaseSession, telemetry_id: UUID) -> bool:
    return delete_telemetry(db, telemetry_id)
