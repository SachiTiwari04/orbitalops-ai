"""Prompt generation module for the AI Diagnostic Engine."""

from app.ai.diagnosis import SatelliteContext
from app.ai.exceptions import PromptGenerationError
from app.digital_twin.state import DigitalTwinState


class PromptBuilder:
    """Builds deterministic prompt strings for diagnostic generation.
    
    Constructs prompts based solely on immutable domain context, ensuring
    testability and provider-independence.
    """
    
    def build(self, satellite: SatelliteContext, state: DigitalTwinState) -> str:
        """Construct the prompt from satellite context and twin state."""
        try:
            prompt = (
                f"Analyze Satellite: {satellite.name} (NORAD: {satellite.norad_id})\n"
                f"Current Status: {satellite.status}\n"
                f"Orbit Type: {satellite.orbit_type}\n\n"
                f"Digital Twin Assessment:\n"
                f"Health Score: {state.health_score}\n"
                f"Operational Status: {state.operational_status.value}\n"
                f"Warnings: {', '.join(state.warnings) if state.warnings else 'None'}\n"
                f"Provide a structured root cause analysis."
            )
            return prompt
        except Exception as e:
            raise PromptGenerationError(f"Failed to build prompt: {e}") from e
