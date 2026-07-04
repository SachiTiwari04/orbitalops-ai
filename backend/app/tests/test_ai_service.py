"""Service-layer tests for AI orchestration."""

from datetime import UTC, datetime
from uuid import uuid4

import pytest

from app.ai.diagnosis import DiagnosisResult, DiagnosticSeverity, SatelliteContext
from app.ai.engine import AIDiagnosticEngine
from app.ai.exceptions import ProviderUnavailableError
from app.digital_twin.state import DigitalTwinState, OperationalStatus
from app.services import ai_service, digital_twin_service, satellite_service


@pytest.fixture
def override_db():
    return "fake_db"


@pytest.fixture
def mock_dt_state(satellite_id):
    return DigitalTwinState(
        satellite_id=satellite_id,
        timestamp=datetime.now(UTC),
        health_score=45.0,
        battery_percentage=20,
        temperature=45.0,
        signal_strength=40,
        operational_status=OperationalStatus.CRITICAL,
        warnings=["Battery low"],
        recommendations=["Shed load"],
    )


def test_generate_satellite_diagnosis_success(
    monkeypatch, override_db, digital_twin_satellite, mock_dt_state
):
    monkeypatch.setattr(
        satellite_service,
        "get_satellite_record",
        lambda db, sat_id: digital_twin_satellite,
    )
    monkeypatch.setattr(
        digital_twin_service,
        "generate_digital_twin",
        lambda db, sat_id: mock_dt_state,
    )
    
    # We mock the engine generation to verify orchestration
    mock_result = DiagnosisResult(
        summary="Service test",
        root_causes=["Root cause 1"],
        recommendations=["Rec 1"],
        confidence=0.9,
        severity=DiagnosticSeverity.WARNING,
        generated_at=datetime.now(UTC),
    )
    monkeypatch.setattr(
        AIDiagnosticEngine,
        "generate_diagnosis",
        lambda self, ctx, state: mock_result
    )

    result = ai_service.generate_satellite_diagnosis(override_db, digital_twin_satellite.id)
    
    assert result is mock_result


def test_generate_satellite_diagnosis_satellite_not_found(monkeypatch, override_db):
    monkeypatch.setattr(
        satellite_service,
        "get_satellite_record",
        lambda db, sat_id: None,
    )

    with pytest.raises(digital_twin_service.SatelliteNotFoundError):
        ai_service.generate_satellite_diagnosis(override_db, uuid4())


def test_generate_satellite_diagnosis_telemetry_unavailable(
    monkeypatch, override_db, digital_twin_satellite
):
    monkeypatch.setattr(
        satellite_service,
        "get_satellite_record",
        lambda db, sat_id: digital_twin_satellite,
    )
    
    def raise_telemetry_unavailable(*args, **kwargs):
        raise digital_twin_service.TelemetryUnavailableError()
        
    monkeypatch.setattr(
        digital_twin_service,
        "generate_digital_twin",
        raise_telemetry_unavailable,
    )

    with pytest.raises(digital_twin_service.TelemetryUnavailableError):
        ai_service.generate_satellite_diagnosis(override_db, digital_twin_satellite.id)


def test_generate_satellite_diagnosis_provider_unavailable(
    monkeypatch, override_db, digital_twin_satellite, mock_dt_state
):
    monkeypatch.setattr(
        satellite_service,
        "get_satellite_record",
        lambda db, sat_id: digital_twin_satellite,
    )
    monkeypatch.setattr(
        digital_twin_service,
        "generate_digital_twin",
        lambda db, sat_id: mock_dt_state,
    )
    
    def raise_provider_error(*args, **kwargs):
        raise ProviderUnavailableError("Simulated offline")
        
    monkeypatch.setattr(
        AIDiagnosticEngine,
        "generate_diagnosis",
        raise_provider_error
    )

    with pytest.raises(ProviderUnavailableError, match="Simulated offline"):
        ai_service.generate_satellite_diagnosis(override_db, digital_twin_satellite.id)


def test_get_ai_provider_returns_mock():
    """Verify the factory defaults to MockProvider (for Sprint 6B)."""
    provider = ai_service.get_ai_provider()
    from app.ai.providers import MockProvider
    assert isinstance(provider, MockProvider)
