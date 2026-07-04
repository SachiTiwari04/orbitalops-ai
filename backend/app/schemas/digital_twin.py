"""Pydantic response schemas for Digital Twin API endpoints.

These schemas serialize the internal ``DigitalTwinState`` dataclass for
the REST API.  The internal computation model is never exposed directly —
each endpoint returns only the fields relevant to its purpose.

No ``Create`` or ``Update`` schemas are needed.  The Digital Twin is a
read-only, computed resource.
"""

from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from app.digital_twin.state import OperationalStatus


class DigitalTwinResponse(BaseModel):
    """Complete Digital Twin state returned by the API.

    Contains the full computed operational snapshot of a satellite,
    including telemetry readings, health score, status, warnings,
    and actionable recommendations.
    """

    model_config = ConfigDict(
        from_attributes=True,
        json_schema_extra={
            "examples": [
                {
                    "satellite_id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
                    "timestamp": "2026-07-04T12:30:00Z",
                    "health_score": 85.0,
                    "battery_percentage": 72,
                    "temperature": 22.4,
                    "signal_strength": 88,
                    "operational_status": "NOMINAL",
                    "warnings": ["Battery below threshold at 72%."],
                    "recommendations": ["Reduce payload power consumption."],
                }
            ]
        },
    )

    satellite_id: UUID = Field(..., description="UUID of the evaluated satellite.")
    timestamp: datetime = Field(
        ..., description="Telemetry timestamp used for this evaluation."
    )
    health_score: float = Field(
        ...,
        ge=0,
        le=100,
        description="Normalised health score on a 0–100 scale.",
        examples=[85.0],
    )
    battery_percentage: int = Field(
        ..., ge=0, le=100, description="Battery charge level.", examples=[72]
    )
    temperature: float = Field(
        ..., description="Spacecraft temperature in °C.", examples=[22.4]
    )
    signal_strength: int = Field(
        ..., ge=0, le=100, description="Communication signal strength.", examples=[88]
    )
    operational_status: OperationalStatus = Field(
        ..., description="Derived operational condition: NOMINAL, DRIFTING, or CRITICAL."
    )
    warnings: list[str] = Field(
        default_factory=list,
        description="Aggregated warning messages from rule evaluations.",
    )
    recommendations: list[str] = Field(
        default_factory=list,
        description="Aggregated actionable recommendations.",
    )


class DigitalTwinHealthResponse(BaseModel):
    """Health-focused subset of the Digital Twin state.

    Returns only health assessment data — score, status, warnings,
    and recommendations — without raw telemetry readings.
    """

    model_config = ConfigDict(
        from_attributes=True,
        json_schema_extra={
            "examples": [
                {
                    "satellite_id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
                    "health_score": 70.0,
                    "operational_status": "DRIFTING",
                    "warnings": [
                        "Battery below threshold at 25%.",
                        "Signal strength degraded at 35.",
                    ],
                    "recommendations": [
                        "Reduce payload power consumption.",
                        "Schedule ground station pass for link quality assessment.",
                    ],
                }
            ]
        },
    )

    satellite_id: UUID = Field(..., description="UUID of the evaluated satellite.")
    health_score: float = Field(
        ...,
        ge=0,
        le=100,
        description="Normalised health score on a 0–100 scale.",
        examples=[70.0],
    )
    operational_status: OperationalStatus = Field(
        ..., description="Derived operational condition: NOMINAL, DRIFTING, or CRITICAL."
    )
    warnings: list[str] = Field(
        default_factory=list,
        description="Aggregated warning messages from rule evaluations.",
    )
    recommendations: list[str] = Field(
        default_factory=list,
        description="Aggregated actionable recommendations.",
    )


class DigitalTwinSummaryResponse(BaseModel):
    """Lightweight dashboard-oriented Digital Twin summary.

    Designed for monitoring dashboards that need a quick overview
    without the full warning and recommendation payloads.
    """

    model_config = ConfigDict(
        from_attributes=True,
        json_schema_extra={
            "examples": [
                {
                    "satellite_id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
                    "health_score": 55.0,
                    "operational_status": "DRIFTING",
                    "warning_count": 2,
                    "recommendation_count": 2,
                    "last_updated": "2026-07-04T12:30:00Z",
                }
            ]
        },
    )

    satellite_id: UUID = Field(..., description="UUID of the evaluated satellite.")
    health_score: float = Field(
        ...,
        ge=0,
        le=100,
        description="Normalised health score on a 0–100 scale.",
        examples=[55.0],
    )
    operational_status: OperationalStatus = Field(
        ..., description="Derived operational condition: NOMINAL, DRIFTING, or CRITICAL."
    )
    warning_count: int = Field(
        ..., ge=0, description="Number of active warnings.", examples=[2]
    )
    recommendation_count: int = Field(
        ..., ge=0, description="Number of active recommendations.", examples=[2]
    )
    last_updated: datetime = Field(
        ...,
        description="Telemetry timestamp of the evaluation input.",
        examples=["2026-07-04T12:30:00Z"],
    )
