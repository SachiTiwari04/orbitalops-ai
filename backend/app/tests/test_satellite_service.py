from app.models.satellite import OrbitType, Satellite, SatelliteStatus, SatelliteType
from app.schemas.satellite import SatelliteCreate, SatelliteUpdate
from app.services import satellite_service as service


def test_create_satellite_record_builds_model_and_delegates(satellite_payload, monkeypatch):
    captured = {}

    def fake_create_satellite(db, satellite):
        captured["satellite"] = satellite
        return satellite

    monkeypatch.setattr(service, "create_satellite", fake_create_satellite)
    payload = SatelliteCreate.model_validate(satellite_payload)

    result = service.create_satellite_record("db", payload)

    assert isinstance(result, Satellite)
    assert result.name == "OPS-DEMO-1"
    assert result.satellite_type == SatelliteType.EARTH_OBSERVATION
    assert captured["satellite"].orbit_type == OrbitType.LEO


def test_get_satellite_record_delegates(satellite_id, monkeypatch):
    monkeypatch.setattr(
        service,
        "get_satellite_by_id",
        lambda db, record_id, include_archived=False: (record_id, include_archived),
    )

    assert service.get_satellite_record("db", satellite_id, include_archived=True) == (
        satellite_id,
        True,
    )


def test_get_satellite_record_by_name_delegates(monkeypatch):
    monkeypatch.setattr(
        service,
        "get_satellite_by_name",
        lambda db, name, include_archived=False: (name, include_archived),
    )

    assert service.get_satellite_record_by_name("db", "OPS-DEMO-1") == (
        "OPS-DEMO-1",
        False,
    )


def test_list_satellite_records_delegates(monkeypatch):
    called = {}

    def fake_list_satellites(db, skip, limit, include_archived):
        called.update({"skip": skip, "limit": limit, "include_archived": include_archived})
        return ["satellite"]

    monkeypatch.setattr(service, "list_satellites", fake_list_satellites)

    assert service.list_satellite_records("db", skip=2, limit=5, include_archived=True) == [
        "satellite"
    ]
    assert called == {"skip": 2, "limit": 5, "include_archived": True}


def test_update_satellite_record_delegates_with_unset_fields(monkeypatch, satellite_sample):
    called = {}

    def fake_update_satellite(db, satellite, update_data):
        called.update(update_data)
        return satellite

    monkeypatch.setattr(service, "update_satellite", fake_update_satellite)
    payload = SatelliteUpdate(status=SatelliteStatus.MAINTENANCE)

    result = service.update_satellite_record("db", satellite_sample, payload)

    assert result is satellite_sample
    assert called == {"status": SatelliteStatus.MAINTENANCE}


def test_archive_satellite_record_delegates(satellite_id, monkeypatch):
    monkeypatch.setattr(service, "archive_satellite", lambda db, record_id: "archived")

    assert service.archive_satellite_record("db", satellite_id) == "archived"
