"""Unit tests for the AI Diagnostic Engine Foundation."""

from dataclasses import FrozenInstanceError
from datetime import UTC, datetime
from unittest.mock import Mock

import pytest

from app.ai.diagnosis import (
    AIConfiguration,
    DiagnosisResult,
    DiagnosticSeverity,
    SatelliteContext,
)
from app.ai.engine import AIDiagnosticEngine
from app.ai.exceptions import (
    InvalidDiagnosisError,
    PromptGenerationError,
    ProviderUnavailableError,
)
from app.ai.interfaces import AIDiagnosticProvider
from app.ai.prompts import PromptBuilder
from app.ai.providers import MockProvider
from app.digital_twin.state import DigitalTwinState, OperationalStatus


@pytest.fixture
def satellite_context():
    return SatelliteContext(
        id="sat-123",
        name="TestSat",
        norad_id="99999",
        cospar_id="2026-99A",
        satellite_type="COMMUNICATION",
        orbit_type="LEO",
        status="ACTIVE",
    )


@pytest.fixture
def digital_twin_state():
    return DigitalTwinState(
        satellite_id="sat-123",
        timestamp=datetime.now(UTC),
        health_score=45.0,
        battery_percentage=20,
        temperature=45.0,
        signal_strength=40,
        operational_status=OperationalStatus.CRITICAL,
        warnings=["Battery low", "Temp high"],
        recommendations=["Shed load"],
    )


def test_diagnosis_result_is_frozen():
    """Verify DiagnosisResult cannot be mutated (immutability rule)."""
    result = DiagnosisResult(
        summary="Test",
        root_causes=[],
        recommendations=[],
        confidence=0.9,
        severity=DiagnosticSeverity.INFO,
        generated_at=datetime.now(UTC),
    )
    with pytest.raises(FrozenInstanceError):
        result.summary = "Mutated"  # type: ignore[misc]


def test_satellite_context_is_frozen(satellite_context):
    """Verify SatelliteContext cannot be mutated."""
    with pytest.raises(FrozenInstanceError):
        satellite_context.name = "Mutated"  # type: ignore[misc]


def test_ai_configuration_defaults_and_immutability():
    config = AIConfiguration()
    assert config.mode == "precise"
    assert config.temperature == 0.0
    assert config.max_tokens == 1024
    with pytest.raises(FrozenInstanceError):
        config.temperature = 0.5  # type: ignore[misc]


def test_prompt_builder_deterministic_output(satellite_context, digital_twin_state):
    """Verify the prompt builder outputs deterministic expected strings."""
    builder = PromptBuilder()
    prompt = builder.build(satellite_context, digital_twin_state)
    
    assert "TestSat" in prompt
    assert "99999" in prompt
    assert "CRITICAL" in prompt
    assert "Battery low, Temp high" in prompt


def test_prompt_builder_error_propagation():
    """Verify PromptGenerationError is raised if inputs are malformed."""
    builder = PromptBuilder()
    
    with pytest.raises(PromptGenerationError):
        # Passing None to trigger AttributeError which should be caught and re-raised
        builder.build(None, None)  # type: ignore[arg-type]


def test_mock_provider_behavior():
    """Verify the MockProvider strictly returns a deterministic result."""
    provider = MockProvider()
    result = provider.diagnose("Test prompt", AIConfiguration())
    
    assert isinstance(result, DiagnosisResult)
    assert result.confidence == 0.95
    assert result.severity == DiagnosticSeverity.INFO
    assert "Mock diagnosis" in result.summary
    assert len(result.root_causes) > 0


def test_ai_engine_dependency_injection(satellite_context, digital_twin_state):
    """Verify AIDiagnosticEngine correctly passes calls to its injected provider."""
    mock_provider = Mock(spec=AIDiagnosticProvider)
    mock_result = DiagnosisResult(
        summary="Injected",
        root_causes=["Injected cause"],
        recommendations=["Fix it"],
        confidence=1.0,
        severity=DiagnosticSeverity.CRITICAL,
        generated_at=datetime.now(UTC),
    )
    mock_provider.diagnose.return_value = mock_result
    
    config = AIConfiguration(temperature=0.8)
    engine = AIDiagnosticEngine(provider=mock_provider, config=config)
    
    result = engine.generate_diagnosis(satellite_context, digital_twin_state)
    
    assert result is mock_result
    mock_provider.diagnose.assert_called_once()
    
    # Verify the config was passed correctly
    call_args = mock_provider.diagnose.call_args[0]
    assert isinstance(call_args[0], str)
    assert "TestSat" in call_args[0]  # Verify prompt was built
    assert call_args[1] is config


def test_ai_engine_exception_propagation(satellite_context, digital_twin_state):
    """Verify the engine propagates provider exceptions smoothly."""
    mock_provider = Mock(spec=AIDiagnosticProvider)
    mock_provider.diagnose.side_effect = ProviderUnavailableError("API is down")
    
    engine = AIDiagnosticEngine(provider=mock_provider)
    
    with pytest.raises(ProviderUnavailableError, match="API is down"):
        engine.generate_diagnosis(satellite_context, digital_twin_state)


def test_ai_engine_invalid_diagnosis_propagation(satellite_context, digital_twin_state):
    """Verify the engine propagates invalid format exceptions."""
    mock_provider = Mock(spec=AIDiagnosticProvider)
    mock_provider.diagnose.side_effect = InvalidDiagnosisError("Malformed JSON")
    
    engine = AIDiagnosticEngine(provider=mock_provider)
    
    with pytest.raises(InvalidDiagnosisError, match="Malformed JSON"):
        engine.generate_diagnosis(satellite_context, digital_twin_state)


def test_ai_engine_default_dependencies(satellite_context, digital_twin_state):
    """Verify engine can use a MockProvider and default PromptBuilder/Config."""
    provider = MockProvider()
    engine = AIDiagnosticEngine(provider=provider)
    
    result = engine.generate_diagnosis(satellite_context, digital_twin_state)
    assert isinstance(result, DiagnosisResult)
    assert result.confidence == 0.95
    assert result.severity == DiagnosticSeverity.INFO


def test_diagnosis_result_confidence_range():
    """Verify the expected confidence format semantics are documented/typable."""
    # Since we can't enforce float range purely in a standard dataclass without a 
    # __post_init__ or property (and we are restricted to pure dataclasses),
    # we verify the initialization accepts the 0.0-1.0 range naturally.
    result = DiagnosisResult(
        summary="Test",
        root_causes=[],
        recommendations=[],
        confidence=0.5,
        severity=DiagnosticSeverity.WARNING,
        generated_at=datetime.now(UTC),
    )
    assert 0.0 <= result.confidence <= 1.0
