from datetime import UTC, datetime, timedelta
from uuid import uuid4

from fastapi.testclient import TestClient

from app.api import telemetry as telemetry_api
from app.database import get_db
from main import app


def _override_db():
    yield "db"


def _client() -> TestClient:
    app.dependency_overrides.clear()
    app.dependency_overrides[get_db] = _override_db
    return TestClient(app)


def test_create_telemetry_returns_created_record(
    monkeypatch, telemetry_payload, telemetry_sample
):
    monkeypatch.setattr(
        telemetry_api,
        "create_telemetry_record",
        lambda db, telemetry_data: telemetry_sample,
    )

    response = _client().post("/telemetry", json=telemetry_payload)

    assert response.status_code == 201
    assert response.json()["id"] == str(telemetry_sample.id)


def test_create_telemetry_rejects_invalid_input(telemetry_payload):
    payload = {**telemetry_payload, "battery": 101}

    response = _client().post("/telemetry", json=payload)

    assert response.status_code == 422


def test_read_telemetry_returns_record(monkeypatch, telemetry_sample):
    monkeypatch.setattr(
        telemetry_api, "get_telemetry_record", lambda db, record_id: telemetry_sample
    )

    response = _client().get(f"/telemetry/{telemetry_sample.id}")

    assert response.status_code == 200
    assert response.json()["id"] == str(telemetry_sample.id)


def test_read_telemetry_returns_not_found(monkeypatch, telemetry_id):
    monkeypatch.setattr(
        telemetry_api, "get_telemetry_record", lambda db, record_id: None
    )

    response = _client().get(f"/telemetry/{telemetry_id}")

    assert response.status_code == 404


def test_latest_telemetry_returns_record(monkeypatch, satellite_id, telemetry_sample):
    monkeypatch.setattr(
        telemetry_api,
        "get_latest_telemetry_record",
        lambda db, satellite_id_arg: telemetry_sample,
    )

    response = _client().get(f"/telemetry/latest/{satellite_id}")

    assert response.status_code == 200
    assert response.json()["satellite_id"] == str(satellite_id)


def test_latest_telemetry_records_support_limit_and_status(
    monkeypatch, satellite_id, telemetry_sample
):
    called = {}

    def fake_latest_records(db, satellite_id_arg, limit, health_status):
        called["limit"] = limit
        called["health_status"] = health_status
        return [telemetry_sample]

    monkeypatch.setattr(
        telemetry_api,
        "get_latest_telemetry_records_for_satellite",
        fake_latest_records,
    )

    response = _client().get(
        f"/telemetry/satellites/{satellite_id}/latest",
        params={"limit": 1, "health_status": "HEALTHY"},
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert called["limit"] == 1
    assert called["health_status"].value == "HEALTHY"


def test_history_supports_time_range_status_and_pagination(
    monkeypatch, satellite_id, telemetry_sample
):
    called = {}
    start_time = datetime.now(UTC) - timedelta(hours=1)
    end_time = datetime.now(UTC)

    def fake_history(db, satellite_id_arg, **filters):
        called.update(filters)
        return [telemetry_sample]

    monkeypatch.setattr(
        telemetry_api, "get_telemetry_records_history", fake_history
    )

    response = _client().get(
        f"/telemetry/satellites/{satellite_id}/history",
        params={
            "start_time": start_time.isoformat(),
            "end_time": end_time.isoformat(),
            "health_status": "HEALTHY",
            "skip": 1,
            "limit": 5,
        },
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert called["skip"] == 1
    assert called["limit"] == 5
    assert called["health_status"].value == "HEALTHY"


def test_history_rejects_invalid_time_range(satellite_id):
    start_time = datetime.now(UTC)
    end_time = start_time - timedelta(minutes=1)

    response = _client().get(
        f"/telemetry/satellites/{satellite_id}/history",
        params={
            "start_time": start_time.isoformat(),
            "end_time": end_time.isoformat(),
        },
    )

    assert response.status_code == 422


def test_count_returns_filtered_count(monkeypatch, satellite_id):
    monkeypatch.setattr(
        telemetry_api,
        "count_telemetry_records_for_satellite",
        lambda db, satellite_id_arg, **filters: 4,
    )

    response = _client().get(f"/telemetry/satellites/{satellite_id}/count")

    assert response.status_code == 200
    assert response.json() == {"satellite_id": str(satellite_id), "count": 4}


def test_delete_telemetry_returns_no_content(monkeypatch, telemetry_id):
    monkeypatch.setattr(
        telemetry_api, "delete_telemetry_record", lambda db, record_id: True
    )

    response = _client().delete(f"/telemetry/{telemetry_id}")

    assert response.status_code == 204


def test_delete_telemetry_returns_not_found(monkeypatch):
    missing_id = uuid4()
    monkeypatch.setattr(
        telemetry_api, "delete_telemetry_record", lambda db, record_id: False
    )

    response = _client().delete(f"/telemetry/{missing_id}")

    assert response.status_code == 404
