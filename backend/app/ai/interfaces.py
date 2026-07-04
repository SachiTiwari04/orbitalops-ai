"""Interfaces for the AI Diagnostics Engine."""

from typing import Protocol

from app.ai.diagnosis import AIConfiguration, DiagnosisResult


class AIDiagnosticProvider(Protocol):
    """Provider-agnostic interface for AI diagnostic generation."""
    
    def diagnose(self, prompt: str, config: AIConfiguration) -> DiagnosisResult:
        """Generate a structured diagnosis from a prompt string.
        
        Args:
            prompt: The formatted deterministic prompt.
            config: Provider-independent configuration for generation.
            
        Returns:
            A structured, immutable DiagnosisResult.
            
        Raises:
            ProviderUnavailableError: If the provider is unreachable.
            InvalidDiagnosisError: If the provider returns a malformed structure.
        """
        ...
