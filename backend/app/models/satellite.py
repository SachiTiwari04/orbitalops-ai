import uuid
from enum import Enum as PythonEnum

from sqlalchemy import Column, Date, DateTime, Enum, Float, Index, Integer, String, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database import Base


class SatelliteType(str, PythonEnum):
    COMMUNICATION = "COMMUNICATION"
    EARTH_OBSERVATION = "EARTH_OBSERVATION"
    NAVIGATION = "NAVIGATION"
    SCIENTIFIC = "SCIENTIFIC"
    WEATHER = "WEATHER"
    MILITARY = "MILITARY"
    TECHNOLOGY_DEMONSTRATION = "TECHNOLOGY_DEMONSTRATION"
    EXPERIMENTAL = "EXPERIMENTAL"


class OrbitType(str, PythonEnum):
    LEO = "LEO"
    MEO = "MEO"
    GEO = "GEO"
    HEO = "HEO"
    POLAR = "POLAR"
    SSO = "SSO"
    SUN_SYNCHRONOUS = "SUN_SYNCHRONOUS"


class SatelliteStatus(str, PythonEnum):
    ACTIVE = "ACTIVE"
    STANDBY = "STANDBY"
    MAINTENANCE = "MAINTENANCE"
    DECOMMISSIONED = "DECOMMISSIONED"
    LOST_CONTACT = "LOST_CONTACT"


class Satellite(Base):
    __tablename__ = "satellites"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(120), nullable=False)
    norad_id = Column(Integer, unique=True, nullable=True)
    cospar_id = Column(String(32), unique=True, nullable=True)
    mission_name = Column(String(160), nullable=True)
    satellite_type = Column(Enum(SatelliteType, name="satellite_type"), nullable=False)
    orbit_type = Column(Enum(OrbitType, name="orbit_type"), nullable=False)
    status = Column(
        Enum(SatelliteStatus, name="satellite_status"),
        nullable=False,
        default=SatelliteStatus.ACTIVE,
    )
    operator = Column(String(160), nullable=True)
    manufacturer = Column(String(160), nullable=True)
    launch_date = Column(Date, nullable=True)
    design_life_years = Column(Float, nullable=True)
    dry_mass_kg = Column(Float, nullable=True)
    description = Column(Text, nullable=True)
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
            "uq_satellites_active_name",
            "name",
            unique=True,
            postgresql_where=deleted_at.is_(None),
        ),
        Index("ix_satellites_status", "status"),
        Index("ix_satellites_orbit_type", "orbit_type"),
    )

    telemetry = relationship("Telemetry", back_populates="satellite")
