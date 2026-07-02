from datetime import UTC, datetime, timedelta
from enum import Enum
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.models.telemetry import HealthStatus


class CommunicationStatus(str, Enum):
    """Raw spacecraft communication link status."""

    CONNECTED = "CONNECTED"
    DEGRADED = "DEGRADED"
    LOST = "LOST"


class SpacecraftMode(str, Enum):
    """Raw operating mode reported by the spacecraft."""

    NOMINAL = "NOMINAL"
    SAFE_MODE = "SAFE_MODE"
    SCIENCE = "SCIENCE"
    MANEUVER = "MANEUVER"
    EMERGENCY = "EMERGENCY"


class OrbitPhase(str, Enum):
    """Raw orbital lighting phase reported for the spacecraft."""

    SUNLIGHT = "SUNLIGHT"
    ECLIPSE = "ECLIPSE"


class PowerTelemetry(BaseModel):
    """Raw spacecraft power subsystem telemetry."""

    battery_percentage: float = Field(..., ge=0, le=100, examples=[82.5])
    solar_panel_output: float = Field(..., ge=0, examples=[144.7])


class ThermalTelemetry(BaseModel):
    """Raw spacecraft thermal subsystem telemetry."""

    temperature: float = Field(..., ge=-273.15, le=1000, examples=[21.4])


class CommunicationTelemetry(BaseModel):
    """Raw spacecraft communication subsystem telemetry."""

    status: CommunicationStatus


class PropulsionTelemetry(BaseModel):
    """Raw spacecraft propulsion subsystem telemetry."""

    fuel_percentage: float = Field(..., ge=0, le=100, examples=[67.2])


class SpacecraftTelemetryPacket(BaseModel):
    """Raw spacecraft telemetry packet grouped by subsystem."""

    satellite_id: str = Field(..., min_length=1, examples=["SAT-OPS-001"])
    mission_name: str = Field(..., min_length=1, examples=["OrbitalOps Demo"])
    timestamp: datetime = Field(..., examples=["2026-07-02T08:30:00Z"])
    mode: SpacecraftMode
    orbit_phase: OrbitPhase
    power: PowerTelemetry
    thermal: ThermalTelemetry
    communication: CommunicationTelemetry
    propulsion: PropulsionTelemetry


class TelemetryCreate(BaseModel):
    """Telemetry payload accepted by the API."""

    model_config = ConfigDict(
        json_schema_extra={
            "examples": [
                {
                    "satellite_id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
                    "battery": 86,
                    "temperature": 18.6,
                    "voltage": 28.4,
                    "current": 4.2,
                    "latitude": 12.9716,
                    "longitude": 77.5946,
                    "altitude": 408.2,
                    "speed": 7660.0,
                    "health_status": "HEALTHY",
                    "signal_strength": 91,
                    "timestamp": "2026-07-02T08:30:00Z",
                }
            ]
        }
    )

    satellite_id: UUID = Field(..., description="Satellite identifier.")
    battery: int = Field(..., ge=0, le=100, description="Battery charge percentage.")
    temperature: float = Field(
        ..., ge=-273.15, le=1000, description="Spacecraft temperature in Celsius."
    )
    voltage: float = Field(..., ge=0, description="Bus voltage.")
    current: float = Field(..., ge=0, description="Electrical current draw.")
    latitude: float = Field(..., ge=-90, le=90)
    longitude: float = Field(..., ge=-180, le=180)
    altitude: float = Field(..., ge=-500, description="Altitude in kilometers.")
    speed: float = Field(..., ge=0, description="Orbital speed in meters per second.")
    health_status: HealthStatus
    signal_strength: int = Field(..., ge=0, le=100)
    timestamp: datetime | None = Field(
        default=None,
        description="Telemetry timestamp. Omit to use the database ingestion time.",
    )

    @field_validator("timestamp")
    @classmethod
    def timestamp_must_not_be_far_future(
        cls, value: datetime | None
    ) -> datetime | None:
        if value is None:
            return value
        timestamp = value if value.tzinfo else value.replace(tzinfo=UTC)
        if timestamp > datetime.now(UTC) + timedelta(minutes=5):
            raise ValueError("timestamp cannot be more than 5 minutes in the future")
        return value


class TelemetryResponse(BaseModel):
    """Telemetry payload returned by the API."""

    model_config = ConfigDict(
        from_attributes=True,
        json_schema_extra={
            "examples": [
                {
                    "id": "6b4f4d82-29fb-4e28-8ba4-14704258c2b6",
                    "satellite_id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
                    "battery": 86,
                    "temperature": 18.6,
                    "voltage": 28.4,
                    "current": 4.2,
                    "latitude": 12.9716,
                    "longitude": 77.5946,
                    "altitude": 408.2,
                    "speed": 7660.0,
                    "health_status": "HEALTHY",
                    "signal_strength": 91,
                    "timestamp": "2026-07-02T08:30:00Z",
                }
            ]
        },
    )

    id: UUID
    satellite_id: UUID
    battery: int
    temperature: float
    voltage: float
    current: float
    latitude: float
    longitude: float
    altitude: float
    speed: float
    health_status: HealthStatus
    signal_strength: int
    timestamp: datetime


class TelemetryCountResponse(BaseModel):
    """Telemetry count response for a satellite and optional filters."""

    satellite_id: UUID
    count: int = Field(..., ge=0)
