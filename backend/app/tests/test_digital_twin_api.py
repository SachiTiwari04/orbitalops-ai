"""API-layer tests for the Digital Twin endpoints."""

from datetime import UTC, datetime
from uuid import uuid4

from fastapi.testclient import TestClient

from app.api import digital_twin as digital_twin_api
from app.database import get_db
from app.digital_twin.state import DigitalTwinState, OperationalStatus
from app.services.digital_twin_service import (
    SatelliteNotFoundError,
    TelemetryUnavailableError,
)
from main import app


def _override_db():
    yield "dummy"


def _client() -> TestClient:
    app.dependency_overrides[get_db] = _override_db
    return TestClient(app)


def _mock_state(satellite_id: uuid4) -> DigitalTwinState:
    return DigitalTwinState(
        satellite_id=satellite_id,
        timestamp=datetime.now(UTC),
        health_score=65.0,
        battery_percentage=45,
        temperature=35.0,
        signal_strength=60,
        operational_status=OperationalStatus.DRIFTING,
        warnings=["Battery low."],
        recommendations=["Conserve power."],
    )


def test_read_digital_twin_success(monkeypatch):
    sat_id = uuid4()
    state = _mock_state(sat_id)
    monkeypatch.setattr(
        digital_twin_api,
        "generate_digital_twin",
        lambda db, sid: state,
    )

    response = _client().get(f"/digital-twin/{sat_id}")

    assert response.status_code == 200
    data = response.json()
    assert data["satellite_id"] == str(sat_id)
    assert data["health_score"] == 65.0
    assert data["operational_status"] == "DRIFTING"
    assert "battery_percentage" in data
    assert "warnings" in data


def test_read_digital_twin_satellite_not_found(monkeypatch):
    sat_id = uuid4()
    def _raise(*args):
        raise SatelliteNotFoundError()
    monkeypatch.setattr(digital_twin_api, "generate_digital_twin", _raise)

    response = _client().get(f"/digital-twin/{sat_id}")

    assert response.status_code == 404
    assert "Satellite not found" in response.json()["detail"]


def test_read_digital_twin_telemetry_unavailable(monkeypatch):
    sat_id = uuid4()
    def _raise(*args):
        raise TelemetryUnavailableError()
    monkeypatch.setattr(digital_twin_api, "generate_digital_twin", _raise)

    response = _client().get(f"/digital-twin/{sat_id}")

    assert response.status_code == 404
    assert "No telemetry available" in response.json()["detail"]


def test_read_digital_twin_health_success(monkeypatch):
    sat_id = uuid4()
    state = _mock_state(sat_id)
    monkeypatch.setattr(
        digital_twin_api,
        "generate_digital_twin",
        lambda db, sid: state,
    )

    response = _client().get(f"/digital-twin/{sat_id}/health")

    assert response.status_code == 200
    data = response.json()
    assert data["satellite_id"] == str(sat_id)
    assert data["health_score"] == 65.0
    assert data["operational_status"] == "DRIFTING"
    assert "warnings" in data
    assert "recommendations" in data


def test_read_digital_twin_health_not_found(monkeypatch):
    sat_id = uuid4()
    def _raise(*args):
        raise SatelliteNotFoundError()
    monkeypatch.setattr(digital_twin_api, "generate_digital_twin", _raise)

    response = _client().get(f"/digital-twin/{sat_id}/health")

    assert response.status_code == 404


def test_read_digital_twin_summary_success(monkeypatch):
    sat_id = uuid4()
    state = _mock_state(sat_id)
    monkeypatch.setattr(
        digital_twin_api,
        "generate_digital_twin",
        lambda db, sid: state,
    )

    response = _client().get(f"/digital-twin/{sat_id}/summary")

    assert response.status_code == 200
    data = response.json()
    assert data["satellite_id"] == str(sat_id)
    assert data["health_score"] == 65.0
    assert data["warning_count"] == 1
    assert data["recommendation_count"] == 1
    assert "last_updated" in data


def test_read_digital_twin_summary_not_found(monkeypatch):
    sat_id = uuid4()
    def _raise(*args):
        raise SatelliteNotFoundError()
    monkeypatch.setattr(digital_twin_api, "generate_digital_twin", _raise)

    response = _client().get(f"/digital-twin/{sat_id}/summary")

    assert response.status_code == 404


def test_response_contains_expected_fields(monkeypatch):
    sat_id = uuid4()
    state = _mock_state(sat_id)
    monkeypatch.setattr(
        digital_twin_api,
        "generate_digital_twin",
        lambda db, sid: state,
    )

    response = _client().get(f"/digital-twin/{sat_id}")

    data = response.json()
    expected_fields = {
        "satellite_id", "timestamp", "health_score", "battery_percentage",
        "temperature", "signal_strength", "operational_status", "warnings",
        "recommendations"
    }
    assert set(data.keys()) == expected_fields


def test_health_response_excludes_telemetry_fields(monkeypatch):
    sat_id = uuid4()
    state = _mock_state(sat_id)
    monkeypatch.setattr(
        digital_twin_api,
        "generate_digital_twin",
        lambda db, sid: state,
    )

    response = _client().get(f"/digital-twin/{sat_id}/health")

    data = response.json()
    assert "battery_percentage" not in data
    assert "temperature" not in data
    assert "signal_strength" not in data


def test_summary_warning_count_matches_warnings(monkeypatch):
    sat_id = uuid4()
    state = _mock_state(sat_id)
    state.warnings.append("Another warning")
    state.recommendations.append("Another rec")
    monkeypatch.setattr(
        digital_twin_api,
        "generate_digital_twin",
        lambda db, sid: state,
    )

    response = _client().get(f"/digital-twin/{sat_id}/summary")

    data = response.json()
    assert data["warning_count"] == 2
    assert data["recommendation_count"] == 2


def test_operational_status_serializes_as_string(monkeypatch):
    sat_id = uuid4()
    state = _mock_state(sat_id)
    monkeypatch.setattr(
        digital_twin_api,
        "generate_digital_twin",
        lambda db, sid: state,
    )

    response = _client().get(f"/digital-twin/{sat_id}")

    data = response.json()
    assert isinstance(data["operational_status"], str)
    assert data["operational_status"] == "DRIFTING"
