from datetime import UTC, datetime
from uuid import uuid4

from fastapi.testclient import TestClient

from app.api import satellite as satellite_api
from app.database import get_db
from main import app


def _override_db():
    yield "db"


def _client() -> TestClient:
    app.dependency_overrides.clear()
    app.dependency_overrides[get_db] = _override_db
    return TestClient(app)


def test_create_satellite_returns_created_record(monkeypatch, satellite_payload, satellite_sample):
    monkeypatch.setattr(
        satellite_api,
        "get_satellite_record_by_name",
        lambda db, name: None,
    )
    monkeypatch.setattr(
        satellite_api,
        "create_satellite_record",
        lambda db, satellite_data: satellite_sample,
    )

    response = _client().post("/satellites", json=satellite_payload)

    assert response.status_code == 201
    assert response.json()["id"] == str(satellite_sample.id)


def test_create_satellite_rejects_duplicate_name(monkeypatch, satellite_payload, satellite_sample):
    monkeypatch.setattr(
        satellite_api,
        "get_satellite_record_by_name",
        lambda db, name: satellite_sample,
    )

    response = _client().post("/satellites", json=satellite_payload)

    assert response.status_code == 409


def test_create_satellite_rejects_invalid_input(satellite_payload):
    payload = {**satellite_payload, "dry_mass_kg": -1}

    response = _client().post("/satellites", json=payload)

    assert response.status_code == 422


def test_list_satellites_returns_records(monkeypatch, satellite_sample):
    called = {}

    def fake_list(db, skip, limit, include_archived):
        called.update({"skip": skip, "limit": limit, "include_archived": include_archived})
        return [satellite_sample]

    monkeypatch.setattr(satellite_api, "list_satellite_records", fake_list)

    response = _client().get(
        "/satellites",
        params={"skip": 1, "limit": 10, "include_archived": "true"},
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert called == {"skip": 1, "limit": 10, "include_archived": True}


def test_read_satellite_returns_record(monkeypatch, satellite_sample):
    monkeypatch.setattr(
        satellite_api, "get_satellite_record", lambda db, record_id: satellite_sample
    )

    response = _client().get(f"/satellites/{satellite_sample.id}")

    assert response.status_code == 200
    assert response.json()["name"] == satellite_sample.name


def test_read_satellite_returns_not_found(monkeypatch, satellite_id):
    monkeypatch.setattr(satellite_api, "get_satellite_record", lambda db, record_id: None)

    response = _client().get(f"/satellites/{satellite_id}")

    assert response.status_code == 404


def test_read_satellite_by_name_returns_record(monkeypatch, satellite_sample):
    monkeypatch.setattr(
        satellite_api,
        "get_satellite_record_by_name",
        lambda db, name: satellite_sample,
    )

    response = _client().get(f"/satellites/name/{satellite_sample.name}")

    assert response.status_code == 200
    assert response.json()["id"] == str(satellite_sample.id)


def test_update_satellite_returns_updated_record(monkeypatch, satellite_sample):
    monkeypatch.setattr(
        satellite_api, "get_satellite_record", lambda db, record_id: satellite_sample
    )
    monkeypatch.setattr(
        satellite_api,
        "get_satellite_record_by_name",
        lambda db, name: None,
    )
    satellite_sample.status = "MAINTENANCE"
    monkeypatch.setattr(
        satellite_api,
        "update_satellite_record",
        lambda db, satellite, satellite_data: satellite_sample,
    )

    response = _client().put(
        f"/satellites/{satellite_sample.id}",
        json={"status": "MAINTENANCE"},
    )

    assert response.status_code == 200
    assert response.json()["status"] == "MAINTENANCE"


def test_update_satellite_returns_not_found(monkeypatch):
    monkeypatch.setattr(satellite_api, "get_satellite_record", lambda db, record_id: None)

    response = _client().put(f"/satellites/{uuid4()}", json={"status": "STANDBY"})

    assert response.status_code == 404


def test_update_satellite_rejects_duplicate_name(monkeypatch, satellite_sample):
    other = type("SatelliteStub", (), {"id": uuid4()})()
    monkeypatch.setattr(
        satellite_api, "get_satellite_record", lambda db, record_id: satellite_sample
    )
    monkeypatch.setattr(
        satellite_api,
        "get_satellite_record_by_name",
        lambda db, name: other,
    )

    response = _client().put(
        f"/satellites/{satellite_sample.id}",
        json={"name": "OPS-DEMO-2"},
    )

    assert response.status_code == 409


def test_delete_satellite_archives_record(monkeypatch, satellite_id, satellite_sample):
    satellite_sample.deleted_at = datetime.now(UTC)
    monkeypatch.setattr(
        satellite_api,
        "archive_satellite_record",
        lambda db, record_id: satellite_sample,
    )

    response = _client().delete(f"/satellites/{satellite_id}")

    assert response.status_code == 204


def test_delete_satellite_returns_not_found(monkeypatch, satellite_id):
    monkeypatch.setattr(
        satellite_api,
        "archive_satellite_record",
        lambda db, record_id: None,
    )

    response = _client().delete(f"/satellites/{satellite_id}")

    assert response.status_code == 404
