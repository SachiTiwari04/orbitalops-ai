"""API tests for AI Diagnostics endpoints."""

from datetime import UTC, datetime
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient

from app.ai.diagnosis import DiagnosisResult, DiagnosticSeverity
from app.ai.exceptions import InvalidDiagnosisError, PromptGenerationError, ProviderUnavailableError
from app.api import ai as ai_api
from app.database import get_db
from app.services.digital_twin_service import SatelliteNotFoundError, TelemetryUnavailableError
from main import app


def _override_db():
    yield "dummy"


@pytest.fixture
def client():
    app.dependency_overrides[get_db] = _override_db
    yield TestClient(app)
    # Cleanup to prevent bleeding into other tests like ground_station
    if get_db in app.dependency_overrides:
        del app.dependency_overrides[get_db]


@pytest.fixture
def mock_diagnosis():
    return DiagnosisResult(
        summary="Test API diagnosis",
        root_causes=["Cause 1", "Cause 2"],
        recommendations=["Rec 1", "Rec 2", "Rec 3"],
        confidence=0.92,
        severity=DiagnosticSeverity.WARNING,
        generated_at=datetime.now(UTC),
    )


def test_read_satellite_diagnosis_success(monkeypatch, client, mock_diagnosis):
    sat_id = uuid4()
    monkeypatch.setattr(ai_api, "generate_satellite_diagnosis", lambda db, sid: mock_diagnosis)

    response = client.get(f"/ai/diagnostics/{sat_id}")

    assert response.status_code == 200
    data = response.json()
    assert data["summary"] == "Test API diagnosis"
    assert len(data["root_causes"]) == 2
    assert len(data["recommendations"]) == 3
    assert data["confidence"] == 0.92
    assert data["severity"] == "WARNING"
    assert "generated_at" in data


def test_read_satellite_diagnosis_summary_success(monkeypatch, client, mock_diagnosis):
    sat_id = uuid4()
    monkeypatch.setattr(ai_api, "generate_satellite_diagnosis", lambda db, sid: mock_diagnosis)

    response = client.get(f"/ai/diagnostics/{sat_id}/summary")

    assert response.status_code == 200
    data = response.json()
    assert data["summary"] == "Test API diagnosis"
    assert "root_causes" not in data
    assert "recommendations" not in data
    assert data["recommendation_count"] == 3
    assert data["confidence"] == 0.92
    assert data["severity"] == "WARNING"


def test_read_satellite_diagnosis_not_found(monkeypatch, client):
    sat_id = uuid4()
    
    def raise_not_found(*args):
        raise SatelliteNotFoundError()
        
    monkeypatch.setattr(ai_api, "generate_satellite_diagnosis", raise_not_found)

    response = client.get(f"/ai/diagnostics/{sat_id}")
    assert response.status_code == 404
    assert "Satellite not found" in response.json()["detail"]


def test_read_satellite_diagnosis_telemetry_unavailable(monkeypatch, client):
    sat_id = uuid4()
    
    def raise_telemetry(*args):
        raise TelemetryUnavailableError()
        
    monkeypatch.setattr(ai_api, "generate_satellite_diagnosis", raise_telemetry)

    response = client.get(f"/ai/diagnostics/{sat_id}")
    assert response.status_code == 404
    assert "No telemetry available" in response.json()["detail"]


def test_read_satellite_diagnosis_provider_unavailable(monkeypatch, client):
    sat_id = uuid4()
    
    def raise_provider(*args):
        raise ProviderUnavailableError()
        
    monkeypatch.setattr(ai_api, "generate_satellite_diagnosis", raise_provider)

    response = client.get(f"/ai/diagnostics/{sat_id}")
    assert response.status_code == 503
    assert "AI Provider is currently unavailable" in response.json()["detail"]


def test_read_satellite_diagnosis_prompt_generation_error(monkeypatch, client):
    sat_id = uuid4()
    
    def raise_prompt(*args):
        raise PromptGenerationError()
        
    monkeypatch.setattr(ai_api, "generate_satellite_diagnosis", raise_prompt)

    response = client.get(f"/ai/diagnostics/{sat_id}")
    assert response.status_code == 500


def test_read_satellite_diagnosis_invalid_diagnosis(monkeypatch, client):
    sat_id = uuid4()
    
    def raise_invalid(*args):
        raise InvalidDiagnosisError()
        
    monkeypatch.setattr(ai_api, "generate_satellite_diagnosis", raise_invalid)

    response = client.get(f"/ai/diagnostics/{sat_id}")
    assert response.status_code == 502
    assert "malformed diagnosis" in response.json()["detail"]
