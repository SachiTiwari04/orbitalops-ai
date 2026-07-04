"""Schemas for AI diagnostics.

These schemas expose the structured output of the AI Diagnostics Engine
to external API clients, ensuring the internal domain models (like DiagnosisResult)
never leak directly into the HTTP layer.
"""

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class AIDiagnosisResponse(BaseModel):
    """Complete diagnostic response returned by the AI Engine."""
    
    summary: str = Field(..., description="High-level summary of the diagnosis.")
    root_causes: list[str] = Field(..., description="Identified root causes of current conditions.")
    recommendations: list[str] = Field(..., description="Actionable recommendations for recovery or maintenance.")
    confidence: float = Field(..., ge=0.0, le=1.0, description="AI confidence score between 0.0 and 1.0.")
    severity: str = Field(..., description="Severity level of the diagnosis (INFO, WARNING, CRITICAL).")
    generated_at: datetime = Field(..., description="Timestamp when the diagnosis was generated.")
    
    model_config = ConfigDict(
        from_attributes=True,
        json_schema_extra={
            "example": {
                "summary": "Mock diagnosis generated successfully.",
                "root_causes": ["Simulated anomaly in subsystem X."],
                "recommendations": ["Initiate standard recovery protocol."],
                "confidence": 0.95,
                "severity": "INFO",
                "generated_at": "2026-07-04T12:00:00Z"
            }
        }
    )


class AIDiagnosisSummaryResponse(BaseModel):
    """Lightweight dashboard summary of an AI diagnosis."""
    
    summary: str = Field(..., description="High-level summary of the diagnosis.")
    severity: str = Field(..., description="Severity level of the diagnosis (INFO, WARNING, CRITICAL).")
    confidence: float = Field(..., ge=0.0, le=1.0, description="AI confidence score between 0.0 and 1.0.")
    recommendation_count: int = Field(..., description="Total number of recommendations provided.")
    generated_at: datetime = Field(..., description="Timestamp when the diagnosis was generated.")
    
    model_config = ConfigDict(
        from_attributes=True,
        json_schema_extra={
            "example": {
                "summary": "Mock diagnosis generated successfully.",
                "severity": "INFO",
                "confidence": 0.95,
                "recommendation_count": 1,
                "generated_at": "2026-07-04T12:00:00Z"
            }
        }
    )
