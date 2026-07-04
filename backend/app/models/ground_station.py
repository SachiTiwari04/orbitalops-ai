import uuid
from enum import Enum as PythonEnum

from sqlalchemy import Column, DateTime, Enum, Float, Index, String, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func

from app.database import Base


class GroundStationStatus(str, PythonEnum):
    ACTIVE = "ACTIVE"
    MAINTENANCE = "MAINTENANCE"
    OFFLINE = "OFFLINE"


class AntennaType(str, PythonEnum):
    PARABOLIC = "PARABOLIC"
    PHASED_ARRAY = "PHASED_ARRAY"
    YAGI = "YAGI"
    HORN = "HORN"
    HELICAL = "HELICAL"


class FrequencyBand(str, PythonEnum):
    L = "L"
    S = "S"
    C = "C"
    X = "X"
    KU = "KU"
    KA = "KA"
    UHF = "UHF"
    VHF = "VHF"


class GroundStation(Base):
    __tablename__ = "ground_stations"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(120), nullable=False)
    code = Column(String(32), nullable=False)
    description = Column(Text, nullable=True)

    organization = Column(String(160), nullable=True)
    
    country = Column(String(160), nullable=True)
    city = Column(String(160), nullable=True)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    altitude_m = Column(Float, nullable=True)

    antenna_type = Column(Enum(AntennaType, name="antenna_type"), nullable=True)
    frequency_band = Column(Enum(FrequencyBand, name="frequency_band"), nullable=True)
    max_range_km = Column(Float, nullable=True)

    status = Column(
        Enum(GroundStationStatus, name="ground_station_status"),
        nullable=False,
        default=GroundStationStatus.ACTIVE,
    )

    created_at = Column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
    updated_at = Column(
        DateTime(timezone=True),
        nullable=False,
        server_default=func.now(),
        onupdate=func.now(),
    )
    deleted_at = Column(DateTime(timezone=True), nullable=True)

    __table_args__ = (
        Index(
            "uq_ground_stations_active_name",
            "name",
            unique=True,
            postgresql_where=deleted_at.is_(None),
        ),
        Index(
            "uq_ground_stations_active_code",
            "code",
            unique=True,
            postgresql_where=deleted_at.is_(None),
        ),
        Index("ix_ground_stations_status", "status"),
        Index("ix_ground_stations_country", "country"),
        Index("ix_ground_stations_organization", "organization"),
        Index("ix_ground_stations_city", "city"),
    )
