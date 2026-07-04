"""Implementation of AI Diagnostic Providers."""

from datetime import UTC, datetime

from app.ai.diagnosis import AIConfiguration, DiagnosisResult, DiagnosticSeverity
from app.ai.interfaces import AIDiagnosticProvider


class MockProvider(AIDiagnosticProvider):
    """Deterministic mock provider for unit testing the orchestration pipeline.
    
    Returns a predefined DiagnosisResult suitable for validating engine data flows
    without hitting an external network or requiring API keys.
    """
    
    def diagnose(self, prompt: str, config: AIConfiguration) -> DiagnosisResult:
        return DiagnosisResult(
            summary="Mock diagnosis generated successfully.",
            root_causes=["Simulated anomaly in subsystem X."],
            recommendations=["Initiate standard recovery protocol."],
            confidence=0.95,
            severity=DiagnosticSeverity.INFO,
            generated_at=datetime.now(UTC)
        )
