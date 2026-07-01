from datetime import datetime
from enum import Enum

from pydantic import BaseModel, Field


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

    battery_percentage: float = Field(..., ge=0, le=100)
    solar_panel_output: float = Field(..., ge=0)


class ThermalTelemetry(BaseModel):
    """Raw spacecraft thermal subsystem telemetry."""

    temperature: float


class CommunicationTelemetry(BaseModel):
    """Raw spacecraft communication subsystem telemetry."""

    status: CommunicationStatus


class PropulsionTelemetry(BaseModel):
    """Raw spacecraft propulsion subsystem telemetry."""

    fuel_percentage: float = Field(..., ge=0, le=100)


class SpacecraftTelemetryPacket(BaseModel):
    """Raw spacecraft telemetry packet grouped by subsystem."""

    satellite_id: str
    mission_name: str
    timestamp: datetime
    mode: SpacecraftMode
    orbit_phase: OrbitPhase
    power: PowerTelemetry
    thermal: ThermalTelemetry
    communication: CommunicationTelemetry
    propulsion: PropulsionTelemetry
