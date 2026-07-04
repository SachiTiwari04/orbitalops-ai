from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.models.ground_station import AntennaType, FrequencyBand, GroundStationStatus


class GroundStationBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=120, examples=["Houston Operations Center"])
    code: str = Field(..., min_length=1, max_length=32, examples=["HOU-01"])
    description: str | None = Field(default=None, max_length=2000)
    organization: str | None = Field(default=None, max_length=160, examples=["OrbitalOps"])
    country: str | None = Field(default=None, max_length=160, examples=["USA"])
    city: str | None = Field(default=None, max_length=160, examples=["Houston"])
    latitude: float | None = Field(default=None, ge=-90, le=90, examples=[29.5502])
    longitude: float | None = Field(default=None, ge=-180, le=180, examples=[-95.097])
    altitude_m: float | None = Field(default=None, ge=-500, examples=[10.5])
    antenna_type: AntennaType | None = None
    frequency_band: FrequencyBand | None = None
    max_range_km: float | None = Field(default=None, gt=0, examples=[3000.0])
    status: GroundStationStatus = GroundStationStatus.ACTIVE

    @field_validator(
        "name",
        "code",
        "description",
        "organization",
        "country",
        "city",
        mode="before",
    )
    @classmethod
    def strip_text(cls, value: str | None) -> str | None:
        if value is None:
            return value
        stripped = value.strip()
        return stripped or None

    @field_validator("name", "code")
    @classmethod
    def require_non_empty(cls, value: str | None) -> str:
        if value is None:
            raise ValueError("field is required")
        return value

    @field_validator("code")
    @classmethod
    def normalize_code(cls, value: str | None) -> str | None:
        if value is None:
            return value
        return value.upper()


class GroundStationCreate(GroundStationBase):
    model_config = ConfigDict(
        json_schema_extra={
            "examples": [
                {
                    "name": "Houston Operations Center",
                    "code": "HOU-01",
                    "description": "Primary telemetry downlink.",
                    "organization": "OrbitalOps",
                    "country": "USA",
                    "city": "Houston",
                    "latitude": 29.5502,
                    "longitude": -95.097,
                    "altitude_m": 10.5,
                    "antenna_type": "PARABOLIC",
                    "frequency_band": "S",
                    "max_range_km": 3000.0,
                    "status": "ACTIVE",
                }
            ]
        }
    )


class GroundStationUpdate(BaseModel):
    model_config = ConfigDict(
        json_schema_extra={
            "examples": [
                {
                    "status": "MAINTENANCE",
                    "description": "Routine antenna recalibration in progress.",
                }
            ]
        }
    )

    name: str | None = Field(default=None, min_length=1, max_length=120)
    code: str | None = Field(default=None, min_length=1, max_length=32)
    description: str | None = Field(default=None, max_length=2000)
    organization: str | None = Field(default=None, max_length=160)
    country: str | None = Field(default=None, max_length=160)
    city: str | None = Field(default=None, max_length=160)
    latitude: float | None = Field(default=None, ge=-90, le=90)
    longitude: float | None = Field(default=None, ge=-180, le=180)
    altitude_m: float | None = Field(default=None, ge=-500)
    antenna_type: AntennaType | None = None
    frequency_band: FrequencyBand | None = None
    max_range_km: float | None = Field(default=None, gt=0)
    status: GroundStationStatus | None = None

    _strip_text = field_validator(
        "name",
        "code",
        "description",
        "organization",
        "country",
        "city",
        mode="before",
    )(GroundStationBase.strip_text)
    _normalize_code = field_validator("code")(GroundStationBase.normalize_code)


class GroundStationResponse(GroundStationBase):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    created_at: datetime
    updated_at: datetime
    deleted_at: datetime | None
