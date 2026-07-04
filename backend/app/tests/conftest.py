from datetime import UTC, datetime
from types import SimpleNamespace
from uuid import uuid4

import pytest

from app.models.satellite import OrbitType, SatelliteStatus, SatelliteType
from app.models.telemetry import HealthStatus
from app.models.ground_station import AntennaType, FrequencyBand, GroundStationStatus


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


@pytest.fixture
def ground_station_id():
    return uuid4()


@pytest.fixture
def ground_station_sample(ground_station_id):
    now = datetime.now(UTC)
    return SimpleNamespace(
        id=ground_station_id,
        name="Houston Operations Center",
        code="HOU-01",
        description="Primary telemetry downlink.",
        organization="OrbitalOps",
        country="USA",
        city="Houston",
        latitude=29.5502,
        longitude=-95.097,
        altitude_m=10.5,
        antenna_type=AntennaType.PARABOLIC,
        frequency_band=FrequencyBand.S,
        max_range_km=3000.0,
        status=GroundStationStatus.ACTIVE,
        created_at=now,
        updated_at=now,
        deleted_at=None,
    )


@pytest.fixture
def ground_station_payload():
    return {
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


# ---------------------------------------------------------------------------
# Digital Twin fixtures
# ---------------------------------------------------------------------------


@pytest.fixture
def digital_twin_satellite(satellite_id):
    """Satellite-like SimpleNamespace with fields the Digital Twin rules inspect."""
    now = datetime.now(UTC)
    return SimpleNamespace(
        id=satellite_id,
        name="DT-SAT-01",
        norad_id=59100,
        cospar_id="2026-010A",
        mission_name="Digital Twin Demo",
        satellite_type=SatelliteType.EARTH_OBSERVATION,
        orbit_type=OrbitType.LEO,
        status=SatelliteStatus.ACTIVE,
        operator="OrbitalOps",
        manufacturer="OrbitalOps Aerospace",
        launch_date=None,
        design_life_years=5,
        dry_mass_kg=420.5,
        description="Fixture satellite for digital twin tests.",
        created_at=now,
        updated_at=now,
        deleted_at=None,
    )


@pytest.fixture
def healthy_telemetry(satellite_id, telemetry_id):
    """Nominal telemetry — all subsystems healthy."""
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
def degraded_telemetry(satellite_id, telemetry_id):
    """Warning-level telemetry — degraded subsystem performance."""
    return SimpleNamespace(
        id=telemetry_id,
        satellite_id=satellite_id,
        battery=25,
        temperature=50.0,
        voltage=12.0,
        current=3.5,
        latitude=12.9716,
        longitude=77.5946,
        altitude=408.2,
        speed=8200.0,
        health_status=HealthStatus.WARNING,
        signal_strength=35,
        timestamp=datetime.now(UTC),
    )


@pytest.fixture
def critical_telemetry(satellite_id, telemetry_id):
    """Critical telemetry — multiple subsystem failures."""
    return SimpleNamespace(
        id=telemetry_id,
        satellite_id=satellite_id,
        battery=10,
        temperature=65.0,
        voltage=5.0,
        current=2.0,
        latitude=12.9716,
        longitude=77.5946,
        altitude=408.2,
        speed=9500.0,
        health_status=HealthStatus.CRITICAL,
        signal_strength=15,
        timestamp=datetime.now(UTC),
    )
