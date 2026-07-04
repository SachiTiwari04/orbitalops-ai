from datetime import UTC, datetime
from types import SimpleNamespace
from uuid import uuid4

import pytest

from app.models.satellite import OrbitType, SatelliteStatus, SatelliteType
from app.models.telemetry import HealthStatus


@pytest.fixture
def satellite_id():
    return uuid4()


@pytest.fixture
def telemetry_id():
    return uuid4()


@pytest.fixture
def telemetry_sample(satellite_id, telemetry_id):
    return SimpleNamespace(
        id=telemetry_id,
        satellite_id=satellite_id,
        battery=86,
        temperature=18.6,
        voltage=28.4,
        current=4.2,
        latitude=12.9716,
        longitude=77.5946,
        altitude=408.2,
        speed=7660.0,
        health_status=HealthStatus.HEALTHY,
        signal_strength=91,
        timestamp=datetime.now(UTC),
    )


@pytest.fixture
def telemetry_payload(satellite_id):
    return {
        "satellite_id": str(satellite_id),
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
        "timestamp": datetime.now(UTC).isoformat(),
    }


@pytest.fixture
def satellite_sample(satellite_id):
    now = datetime.now(UTC)
    return SimpleNamespace(
        id=satellite_id,
        name="OPS-DEMO-1",
        norad_id=59001,
        cospar_id="2026-001A",
        mission_name="OrbitalOps Demo",
        satellite_type=SatelliteType.EARTH_OBSERVATION,
        orbit_type=OrbitType.LEO,
        status=SatelliteStatus.ACTIVE,
        operator="OrbitalOps",
        manufacturer="OrbitalOps Aerospace",
        launch_date=None,
        design_life_years=5,
        dry_mass_kg=420.5,
        description="Demo satellite for mission operations workflows.",
        created_at=now,
        updated_at=now,
        deleted_at=None,
    )


@pytest.fixture
def satellite_payload():
    return {
        "name": "OPS-DEMO-1",
        "norad_id": 59001,
        "cospar_id": "2026-001A",
        "mission_name": "OrbitalOps Demo",
        "satellite_type": "EARTH_OBSERVATION",
        "orbit_type": "LEO",
        "status": "ACTIVE",
        "operator": "OrbitalOps",
        "manufacturer": "OrbitalOps Aerospace",
        "design_life_years": 5,
        "dry_mass_kg": 420.5,
        "description": "Demo satellite for mission operations workflows.",
    }
