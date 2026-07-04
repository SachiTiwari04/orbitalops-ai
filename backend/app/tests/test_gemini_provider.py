"""Unit tests for the Gemini AI Provider implementation."""

from datetime import UTC, datetime
from unittest.mock import Mock, patch

import pytest
from google.genai.errors import APIError

from app.ai.diagnosis import AIConfiguration, DiagnosisResult, DiagnosticSeverity
from app.ai.exceptions import InvalidDiagnosisError, ProviderUnavailableError
from app.ai.gemini_provider import GeminiProvider
from app.core.ai_config import AIConfig


@pytest.fixture
def mock_config():
    return AIConfig(
        api_key="test_api_key",
        model="gemini-test-model",
        temperature=0.1,
        max_output_tokens=500,
    )


@pytest.fixture
def gemini_provider(mock_config, monkeypatch):
    """Fixture that initializes GeminiProvider with a deeply mocked SDK Client."""
    with patch("app.ai.gemini_provider.genai.Client") as mock_client_class:
        mock_client = Mock()
        mock_client_class.return_value = mock_client
        provider = GeminiProvider(config=mock_config)
        # Bind the mock client specifically so we can assert on it in tests
        provider.client = mock_client
        yield provider


def test_gemini_provider_success(gemini_provider):
    """Verify the provider correctly maps structured JSON into a DiagnosisResult."""
    # Construct a mock SDK response
    mock_response = Mock()
    mock_response.text = '''
    {
        "summary": "Mock Gemini Success",
        "root_causes": ["Cause A"],
        "recommendations": ["Rec A"],
        "confidence": 0.88,
        "severity": "WARNING"
    }
    '''
    gemini_provider.client.models.generate_content.return_value = mock_response

    # Execute
    result = gemini_provider.diagnose("Test prompt", AIConfiguration())

    # Verify
    assert isinstance(result, DiagnosisResult)
    assert result.summary == "Mock Gemini Success"
    assert result.confidence == 0.88
    assert result.severity == DiagnosticSeverity.WARNING
    assert "Cause A" in result.root_causes
    
    # Verify the SDK was called correctly
    gemini_provider.client.models.generate_content.assert_called_once()
    call_kwargs = gemini_provider.client.models.generate_content.call_args.kwargs
    assert call_kwargs["model"] == "gemini-test-model"
    assert call_kwargs["contents"] == "Test prompt"
    assert call_kwargs["config"].response_mime_type == "application/json"


def test_gemini_provider_invalid_json(gemini_provider):
    """Verify malformed JSON raises the domain-specific InvalidDiagnosisError."""
    mock_response = Mock()
    mock_response.text = '{"malformed json"'
    gemini_provider.client.models.generate_content.return_value = mock_response

    with pytest.raises(InvalidDiagnosisError, match="Failed to parse provider JSON"):
        gemini_provider.diagnose("Test prompt", AIConfiguration())


def test_gemini_provider_missing_fields(gemini_provider):
    """Verify missing required JSON keys raise InvalidDiagnosisError."""
    mock_response = Mock()
    mock_response.text = '{"summary": "Missing other keys"}'
    gemini_provider.client.models.generate_content.return_value = mock_response

    with pytest.raises(InvalidDiagnosisError, match="Failed to parse provider JSON"):
        gemini_provider.diagnose("Test prompt", AIConfiguration())


def test_gemini_provider_empty_response(gemini_provider):
    """Verify an empty string response raises InvalidDiagnosisError."""
    mock_response = Mock()
    mock_response.text = ""
    gemini_provider.client.models.generate_content.return_value = mock_response

    with pytest.raises(InvalidDiagnosisError, match="Gemini returned an empty response."):
        gemini_provider.diagnose("Test prompt", AIConfiguration())


def test_gemini_provider_sdk_api_error(gemini_provider):
    """Verify SDK API exceptions are caught and mapped to ProviderUnavailableError."""
    # We create a fake APIError to bypass its complex __init__ requirements
    class FakeAPIError(APIError):
        def __init__(self, message):
            self.message = message
        def __str__(self):
            return self.message

    gemini_provider.client.models.generate_content.side_effect = FakeAPIError("Quota exceeded")

    with pytest.raises(ProviderUnavailableError, match="Gemini API Error: Quota exceeded"):
        gemini_provider.diagnose("Test prompt", AIConfiguration())


def test_gemini_provider_unexpected_sdk_error(gemini_provider):
    """Verify generic exceptions are caught and mapped to ProviderUnavailableError."""
    gemini_provider.client.models.generate_content.side_effect = ConnectionError("Network down")

    with pytest.raises(ProviderUnavailableError, match="Unexpected provider error: Network down"):
        gemini_provider.diagnose("Test prompt", AIConfiguration())


def test_ai_config_env_loading(monkeypatch):
    """Verify AIConfig correctly requires API key but falls back on defaults."""
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    
    with pytest.raises(ValueError, match="Missing required environment variable"):
        AIConfig.load_from_env()
        
    monkeypatch.setenv("GEMINI_API_KEY", "test-key-123")
    monkeypatch.setenv("GEMINI_TEMPERATURE", "0.5")
    
    config = AIConfig.load_from_env()
    assert config.api_key == "test-key-123"
    assert config.model == "gemini-2.5-pro"  # Default
    assert config.temperature == 0.5
    assert config.max_output_tokens == 1024  # Default
