"""Service layer for orchestrating the AI Diagnostic Engine.

This service ties together the database layer (Satellite CRUD), the
computation layer (Digital Twin), and the pure AI domain, ensuring 
strict architectural boundaries are maintained.
"""

from uuid import UUID

from app.ai.diagnosis import DiagnosisResult, SatelliteContext
from app.ai.engine import AIDiagnosticEngine
from app.ai.gemini_provider import GeminiProvider
from app.ai.interfaces import AIDiagnosticProvider
from app.core.ai_config import AIConfig
from app.database import DatabaseSession
from app.services import digital_twin_service, satellite_service


def get_ai_provider() -> AIDiagnosticProvider:
    """Factory for the AI Provider.
    
    Loads configuration from environment variables and returns a fully
    initialized GeminiProvider, abstracting the SDK from the orchestration logic.
    """
    config = AIConfig.load_from_env()
    return GeminiProvider(config=config)


def generate_satellite_diagnosis(db: DatabaseSession, satellite_id: UUID) -> DiagnosisResult:
    """Orchestrate the generation of an AI diagnosis for a satellite.
    
    1. Fetches the satellite record.
    2. Generates the current digital twin state.
    3. Translates the ORM model to an immutable domain DTO.
    4. Invokes the AI Diagnostic Engine.
    
    Args:
        db: The database session.
        satellite_id: The UUID of the satellite to diagnose.
        
    Returns:
        A structured DiagnosisResult.
        
    Raises:
        SatelliteNotFoundError: If the satellite does not exist.
        TelemetryUnavailableError: If the satellite lacks telemetry data.
        ProviderUnavailableError: If the AI provider is offline.
        PromptGenerationError: If prompt construction fails.
        InvalidDiagnosisError: If the AI returns malformed output.
    """
    # 1. Fetch satellite
    satellite = satellite_service.get_satellite_record(db, satellite_id)
    if not satellite:
        raise digital_twin_service.SatelliteNotFoundError(f"Satellite {satellite_id} not found")
        
    # 2. Fetch digital twin state
    dt_state = digital_twin_service.generate_digital_twin(db, satellite_id)
    
    # 3. Translate ORM to immutable context
    context = SatelliteContext(
        id=str(satellite.id),
        name=satellite.name,
        norad_id=satellite.norad_id,
        cospar_id=satellite.cospar_id,
        satellite_type=satellite.satellite_type.value,
        orbit_type=satellite.orbit_type.value,
        status=satellite.status.value,
    )
    
    # 4. Invoke Engine
    provider = get_ai_provider()
    engine = AIDiagnosticEngine(provider=provider)
    
    return engine.generate_diagnosis(context, dt_state)
