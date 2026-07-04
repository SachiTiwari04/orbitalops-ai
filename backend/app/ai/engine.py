"""Orchestration engine for AI Diagnostics."""

from app.ai.diagnosis import AIConfiguration, DiagnosisResult, SatelliteContext
from app.ai.interfaces import AIDiagnosticProvider
from app.ai.prompts import PromptBuilder
from app.digital_twin.state import DigitalTwinState


class AIDiagnosticEngine:
    """Orchestrates AI diagnostic generation.
    
    Acts as the entry point for AI evaluations. It translates domain models
    into a prompt using the PromptBuilder and delegates the actual LLM
    invocation to an injected AIDiagnosticProvider.
    """
    
    def __init__(
        self,
        provider: AIDiagnosticProvider,
        config: AIConfiguration | None = None,
        prompt_builder: PromptBuilder | None = None
    ):
        """Initialize the diagnostic engine with its dependencies.
        
        Args:
            provider: Protocol-compliant AI provider implementation.
            config: Configuration defining temperature, tokens, etc.
            prompt_builder: Builder used to formulate the prompt.
        """
        self.provider = provider
        self.config = config or AIConfiguration()
        self.prompt_builder = prompt_builder or PromptBuilder()

    def generate_diagnosis(
        self, satellite: SatelliteContext, state: DigitalTwinState
    ) -> DiagnosisResult:
        """Generate a diagnosis for a given satellite and its digital twin state.
        
        Orchestrates prompt building and provider delegation.
        
        Args:
            satellite: Immutable context representing the satellite.
            state: The latest evaluated digital twin state.
            
        Returns:
            DiagnosisResult containing structured analysis and recommendations.
            
        Raises:
            PromptGenerationError: If the prompt cannot be constructed.
            ProviderUnavailableError: If the provider is unreachable.
            InvalidDiagnosisError: If the provider's output is malformed.
        """
        prompt = self.prompt_builder.build(satellite, state)
        return self.provider.diagnose(prompt, self.config)
