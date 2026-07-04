"""Gemini implementation of the AI Diagnostic Provider."""

import json
from datetime import UTC, datetime

from google import genai
from google.genai import types
from google.genai.errors import APIError

from app.ai.diagnosis import AIConfiguration, DiagnosisResult, DiagnosticSeverity
from app.ai.exceptions import InvalidDiagnosisError, ProviderUnavailableError
from app.ai.interfaces import AIDiagnosticProvider
from app.core.ai_config import AIConfig


class GeminiProvider(AIDiagnosticProvider):
    """Production provider integrating the official google-genai SDK.
    
    Acts as an Anti-Corruption Layer, insulating the backend from raw
    LLM string payloads and SDK-specific exception classes.
    """

    def __init__(self, config: AIConfig):
        """Initialize the Gemini Provider with strict configuration.
        
        Args:
            config: Secure configuration containing the API key and model parameters.
        """
        self.config = config
        self.client = genai.Client(api_key=config.api_key)
        
        # Expose provider metadata for future observability without polluting DiagnosisResult
        self.provider_name = "google-genai"
        self.model_name = config.model

    def diagnose(self, prompt: str, ai_config: AIConfiguration) -> DiagnosisResult:
        """Generate a diagnosis using the Gemini SDK.
        
        Args:
            prompt: The formatted deterministic prompt string.
            ai_config: Provider-independent overrides (temperature, tokens).
            
        Returns:
            A structured DiagnosisResult.
            
        Raises:
            ProviderUnavailableError: On network, auth, or timeout issues.
            InvalidDiagnosisError: On malformed JSON responses.
        """
        # Resolve configurations
        temperature = ai_config.temperature if ai_config else self.config.temperature
        max_tokens = ai_config.max_tokens if ai_config else self.config.max_output_tokens

        generation_config = types.GenerateContentConfig(
            temperature=temperature,
            max_output_tokens=max_tokens,
            response_mime_type="application/json",
            # We explicitly instruct the model on the required JSON schema
            # to guarantee deterministic parsing into DiagnosisResult.
            system_instruction=(
                "You are an AI diagnostic engine for orbital spacecraft. "
                "Analyze the provided telemetry and status to determine root causes. "
                "You must respond ONLY with a valid JSON object matching this schema: "
                "{"
                '  "summary": "High-level summary (string)",'
                '  "root_causes": ["cause 1", "cause 2"],'
                '  "recommendations": ["rec 1", "rec 2"],'
                '  "confidence": 0.95,'
                '  "severity": "INFO" | "WARNING" | "CRITICAL"'
                "}"
            ),
        )

        try:
            response = self.client.models.generate_content(
                model=self.model_name,
                contents=prompt,
                config=generation_config,
            )
            raw_text = response.text
            if not raw_text:
                raise InvalidDiagnosisError("Gemini returned an empty response.")
        except InvalidDiagnosisError:
            raise
        except APIError as e:
            # Map SDK API errors into domain-safe exception
            raise ProviderUnavailableError(f"Gemini API Error: {str(e)}") from e
        except Exception as e:
            # Catch all other network/timeout errors from the SDK
            raise ProviderUnavailableError(f"Unexpected provider error: {str(e)}") from e

        # Parse the JSON and map to immutable domain model
        try:
            data = json.loads(raw_text)
            
            # Map strictly to the internal dataclass (Anti-Corruption Layer)
            return DiagnosisResult(
                summary=str(data["summary"]),
                root_causes=[str(rc) for rc in data["root_causes"]],
                recommendations=[str(r) for r in data["recommendations"]],
                confidence=float(data["confidence"]),
                severity=DiagnosticSeverity(data["severity"]),
                generated_at=datetime.now(UTC),
            )
        except (json.JSONDecodeError, KeyError, ValueError) as e:
            # Prevent malformed LLM hallucinations from crashing the backend logic
            raise InvalidDiagnosisError(f"Failed to parse provider JSON payload: {e}") from e
