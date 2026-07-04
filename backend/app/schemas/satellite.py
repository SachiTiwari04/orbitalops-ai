from datetime import UTC, date, datetime, timedelta
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.models.satellite import OrbitType, SatelliteStatus, SatelliteType


class SatelliteBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=120, examples=["OPS-DEMO-1"])
    norad_id: int | None = Field(default=None, ge=1, le=999999, examples=[59001])
    cospar_id: str | None = Field(
        default=None,
        min_length=8,
        max_length=32,
        examples=["2026-001A"],
        description="International designator, commonly formatted as YYYY-NNNA.",
    )
    mission_name: str | None = Field(default=None, max_length=160)
    satellite_type: SatelliteType
    orbit_type: OrbitType
    status: SatelliteStatus = SatelliteStatus.ACTIVE
    operator: str | None = Field(default=None, max_length=160)
    manufacturer: str | None = Field(default=None, max_length=160)
    launch_date: date | None = None
    design_life_years: float | None = Field(default=None, gt=0, le=100)
    dry_mass_kg: float | None = Field(default=None, gt=0, le=1_000_000)
    description: str | None = Field(default=None, max_length=2000)

    @field_validator(
        "name",
        "cospar_id",
        "mission_name",
        "operator",
        "manufacturer",
        "description",
        mode="before",
    )
    @classmethod
    def strip_text(cls, value: str | None) -> str | None:
        if value is None:
            return value
        stripped = value.strip()
        return stripped or None

    @field_validator("name")
    @classmethod
    def name_is_required(cls, value: str | None) -> str:
        if value is None:
            raise ValueError("name is required")
        return value

    @field_validator("cospar_id")
    @classmethod
    def normalize_cospar_id(cls, value: str | None) -> str | None:
        if value is None:
            return value
        return value.upper()

    @field_validator("launch_date")
    @classmethod
    def launch_date_must_not_be_far_future(
        cls, value: date | None
    ) -> date | None:
        if value is None:
            return value
        if value > (datetime.now(UTC) + timedelta(days=3650)).date():
            raise ValueError("launch_date cannot be more than 10 years in the future")
        return value


class SatelliteCreate(SatelliteBase):
    model_config = ConfigDict(
        json_schema_extra={
            "examples": [
                {
                    "name": "OPS-DEMO-1",
                    "norad_id": 59001,
                    "cospar_id": "2026-001A",
                    "mission_name": "OrbitalOps Demo",
                    "satellite_type": "EARTH_OBSERVATION",
                    "orbit_type": "LEO",
                    "status": "ACTIVE",
                    "operator": "OrbitalOps",
                    "manufacturer": "OrbitalOps Aerospace",
                    "launch_date": "2026-03-15",
                    "design_life_years": 5,
                    "dry_mass_kg": 420.5,
                    "description": "Demo satellite for mission operations workflows.",
                }
            ]
        }
    )


class SatelliteUpdate(BaseModel):
    model_config = ConfigDict(
        json_schema_extra={
            "examples": [
                {
                    "status": "MAINTENANCE",
                    "description": "Payload calibration window in progress.",
                }
            ]
        }
    )

    name: str | None = Field(default=None, min_length=1, max_length=120)
    norad_id: int | None = Field(default=None, ge=1, le=999999)
    cospar_id: str | None = Field(default=None, min_length=8, max_length=32)
    mission_name: str | None = Field(default=None, max_length=160)
    satellite_type: SatelliteType | None = None
    orbit_type: OrbitType | None = None
    status: SatelliteStatus | None = None
    operator: str | None = Field(default=None, max_length=160)
    manufacturer: str | None = Field(default=None, max_length=160)
    launch_date: date | None = None
    design_life_years: float | None = Field(default=None, gt=0, le=100)
    dry_mass_kg: float | None = Field(default=None, gt=0, le=1_000_000)
    description: str | None = Field(default=None, max_length=2000)

    _strip_text = field_validator(
        "name",
        "cospar_id",
        "mission_name",
        "operator",
        "manufacturer",
        "description",
        mode="before",
    )(SatelliteBase.strip_text)
    _normalize_cospar_id = field_validator("cospar_id")(SatelliteBase.normalize_cospar_id)
    _validate_launch_date = field_validator("launch_date")(
        SatelliteBase.launch_date_must_not_be_far_future
    )


class SatelliteResponse(SatelliteBase):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    created_at: datetime
    updated_at: datetime
    deleted_at: datetime | None
