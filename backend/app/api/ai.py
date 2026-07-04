"""API router for AI Diagnostics.

Exposes REST endpoints for consuming the AI Diagnostic Engine,
translating pure domain exceptions into appropriate HTTP responses.
"""

from dataclasses import asdict
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status

from app.ai.exceptions import (
    InvalidDiagnosisError,
    PromptGenerationError,
    ProviderUnavailableError,
)
from app.database import DatabaseSession, get_db
from app.schemas.ai import AIDiagnosisResponse, AIDiagnosisSummaryResponse
from app.services.ai_service import generate_satellite_diagnosis
from app.services.digital_twin_service import SatelliteNotFoundError, TelemetryUnavailableError


router = APIRouter(prefix="/ai", tags=["AI Diagnostics"])


@router.get(
    "/diagnostics/{satellite_id}",
    response_model=AIDiagnosisResponse,
    summary="Generate comprehensive AI diagnosis",
    description="Invokes the AI engine to diagnose the satellite based on its digital twin.",
)
def read_satellite_diagnosis(
    satellite_id: UUID, db: DatabaseSession = Depends(get_db)
) -> AIDiagnosisResponse:
    try:
        diagnosis = generate_satellite_diagnosis(db, satellite_id)
    except SatelliteNotFoundError:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Satellite not found.")
    except TelemetryUnavailableError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, 
            detail="No telemetry available for this satellite."
        )
    except ProviderUnavailableError:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE, 
            detail="AI Provider is currently unavailable."
        )
    except PromptGenerationError:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, 
            detail="Failed to generate diagnostic prompt."
        )
    except InvalidDiagnosisError:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY, 
            detail="Received malformed diagnosis from AI Provider."
        )
        
    return AIDiagnosisResponse.model_validate(asdict(diagnosis))


@router.get(
    "/diagnostics/{satellite_id}/summary",
    response_model=AIDiagnosisSummaryResponse,
    summary="Get lightweight AI diagnosis summary",
    description="Returns a dashboard-friendly summary of the AI diagnosis.",
)
def read_satellite_diagnosis_summary(
    satellite_id: UUID, db: DatabaseSession = Depends(get_db)
) -> AIDiagnosisSummaryResponse:
    try:
        diagnosis = generate_satellite_diagnosis(db, satellite_id)
    except SatelliteNotFoundError:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Satellite not found.")
    except TelemetryUnavailableError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, 
            detail="No telemetry available for this satellite."
        )
    except ProviderUnavailableError:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE, 
            detail="AI Provider is currently unavailable."
        )
    except PromptGenerationError:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, 
            detail="Failed to generate diagnostic prompt."
        )
    except InvalidDiagnosisError:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY, 
            detail="Received malformed diagnosis from AI Provider."
        )
        
    result_dict = asdict(diagnosis)
    result_dict["recommendation_count"] = len(diagnosis.recommendations)
    
    return AIDiagnosisSummaryResponse.model_validate(result_dict)
