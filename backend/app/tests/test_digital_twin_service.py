"""Service-layer tests for the Digital Twin engine.

These tests ensure the ``digital_twin_service`` correctly orchestrates existing
service-layer dependencies and the underlying computation engine.
"""

from datetime import UTC, datetime
from uuid import uuid4

import pytest

from app.digital_twin.state import DigitalTwinState, OperationalStatus
from app.services import digital_twin_service
from app.services.digital_twin_service import (
    SatelliteNotFoundError,
    TelemetryUnavailableError,
    generate_digital_twin,
)


@pytest.fixture
def override_db():
    return "fake_db"


def test_generate_digital_twin_success(monkeypatch, override_db, digital_twin_satellite, healthy_telemetry):
    monkeypatch.setattr(
        digital_twin_service,
        "get_satellite_record",
        lambda db, sat_id: digital_twin_satellite,
    )
    monkeypatch.setattr(
        digital_twin_service,
        "get_latest_telemetry_record",
        lambda db, sat_id: healthy_telemetry,
    )

    state = generate_digital_twin(override_db, digital_twin_satellite.id)

    assert isinstance(state, DigitalTwinState)
    assert state.satellite_id == digital_twin_satellite.id
    assert state.health_score == 100.0
    assert state.operational_status == OperationalStatus.NOMINAL
    assert len(state.warnings) == 0


def test_generate_digital_twin_satellite_not_found(monkeypatch, override_db):
    monkeypatch.setattr(
        digital_twin_service,
        "get_satellite_record",
        lambda db, sat_id: None,
    )

    with pytest.raises(SatelliteNotFoundError) as exc_info:
        generate_digital_twin(override_db, uuid4())
    
    assert "not found" in str(exc_info.value)


def test_generate_digital_twin_telemetry_unavailable(monkeypatch, override_db, digital_twin_satellite):
    monkeypatch.setattr(
        digital_twin_service,
        "get_satellite_record",
        lambda db, sat_id: digital_twin_satellite,
    )
    monkeypatch.setattr(
        digital_twin_service,
        "get_latest_telemetry_record",
        lambda db, sat_id: None,
    )

    with pytest.raises(TelemetryUnavailableError) as exc_info:
        generate_digital_twin(override_db, digital_twin_satellite.id)
        
    assert "No telemetry available" in str(exc_info.value)


def test_generate_digital_twin_healthy_state(monkeypatch, override_db, digital_twin_satellite, healthy_telemetry):
    monkeypatch.setattr(
        digital_twin_service,
        "get_satellite_record",
        lambda db, sat_id: digital_twin_satellite,
    )
    monkeypatch.setattr(
        digital_twin_service,
        "get_latest_telemetry_record",
        lambda db, sat_id: healthy_telemetry,
    )

    state = generate_digital_twin(override_db, digital_twin_satellite.id)

    assert state.health_score == 100.0
    assert state.operational_status == OperationalStatus.NOMINAL


def test_generate_digital_twin_warning_state(monkeypatch, override_db, digital_twin_satellite, degraded_telemetry):
    monkeypatch.setattr(
        digital_twin_service,
        "get_satellite_record",
        lambda db, sat_id: digital_twin_satellite,
    )
    monkeypatch.setattr(
        digital_twin_service,
        "get_latest_telemetry_record",
        lambda db, sat_id: degraded_telemetry,
    )

    state = generate_digital_twin(override_db, digital_twin_satellite.id)

    assert state.health_score == 45.0
    assert state.operational_status == OperationalStatus.CRITICAL
    assert len(state.warnings) > 0


def test_generate_digital_twin_critical_state(monkeypatch, override_db, digital_twin_satellite, critical_telemetry):
    monkeypatch.setattr(
        digital_twin_service,
        "get_satellite_record",
        lambda db, sat_id: digital_twin_satellite,
    )
    monkeypatch.setattr(
        digital_twin_service,
        "get_latest_telemetry_record",
        lambda db, sat_id: critical_telemetry,
    )

    state = generate_digital_twin(override_db, digital_twin_satellite.id)

    assert state.operational_status == OperationalStatus.CRITICAL
