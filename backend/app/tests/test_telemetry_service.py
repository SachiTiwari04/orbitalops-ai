from datetime import UTC, datetime, timedelta

from app.models.telemetry import HealthStatus, Telemetry
from app.schemas.telemetry import TelemetryCreate
from app.services import telemetry_service as service


def test_create_telemetry_record_builds_model_and_delegates(
    monkeypatch, telemetry_payload
):
    captured = {}

    def fake_create_telemetry(db, telemetry):
        captured["telemetry"] = telemetry
        return telemetry

    monkeypatch.setattr(service, "create_telemetry", fake_create_telemetry)
    payload = TelemetryCreate.model_validate(telemetry_payload)

    result = service.create_telemetry_record("db", payload)

    assert isinstance(result, Telemetry)
    assert captured["telemetry"].satellite_id == payload.satellite_id
    assert captured["telemetry"].health_status == HealthStatus.HEALTHY


def test_get_telemetry_record_delegates(monkeypatch, telemetry_id):
    monkeypatch.setattr(
        service, "get_telemetry_by_id", lambda db, record_id: ("db", record_id)
    )

    assert service.get_telemetry_record("db", telemetry_id) == ("db", telemetry_id)


def test_get_latest_telemetry_records_for_satellite_delegates(
    monkeypatch, satellite_id
):
    called = {}

    def fake_latest_records(db, satellite_id_arg, limit, health_status):
        called.update(
            {
                "db": db,
                "satellite_id": satellite_id_arg,
                "limit": limit,
                "health_status": health_status,
            }
        )
        return ["record"]

    monkeypatch.setattr(service, "get_latest_telemetry_records", fake_latest_records)

    result = service.get_latest_telemetry_records_for_satellite(
        "db", satellite_id, limit=3, health_status=HealthStatus.WARNING
    )

    assert result == ["record"]
    assert called == {
        "db": "db",
        "satellite_id": satellite_id,
        "limit": 3,
        "health_status": HealthStatus.WARNING,
    }


def test_history_passes_filters_to_crud(monkeypatch, satellite_id):
    start_time = datetime.now(UTC) - timedelta(hours=1)
    end_time = datetime.now(UTC)
    called = {}

    def fake_history(db, satellite_id, **kwargs):
        called["db"] = db
        called["satellite_id"] = satellite_id
        called.update(kwargs)
        return ["record"]

    monkeypatch.setattr(service, "get_telemetry_history", fake_history)

    result = service.get_telemetry_records_history(
        db="db",
        satellite_id=satellite_id,
        skip=2,
        limit=4,
        start_time=start_time,
        end_time=end_time,
        health_status=HealthStatus.CRITICAL,
    )

    assert result == ["record"]
    assert called["db"] == "db"
    assert called["satellite_id"] == satellite_id
    assert called["skip"] == 2
    assert called["limit"] == 4
    assert called["start_time"] == start_time
    assert called["end_time"] == end_time
    assert called["health_status"] == HealthStatus.CRITICAL


def test_count_telemetry_records_for_satellite_delegates(monkeypatch, satellite_id):
    monkeypatch.setattr(
        service,
        "count_telemetry_for_satellite",
        lambda db, satellite_id, **filters: 7,
    )

    assert service.count_telemetry_records_for_satellite("db", satellite_id) == 7


def test_delete_telemetry_record_delegates(monkeypatch, telemetry_id):
    monkeypatch.setattr(service, "delete_telemetry", lambda db, record_id: True)

    assert service.delete_telemetry_record("db", telemetry_id) is True
