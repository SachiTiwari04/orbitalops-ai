from datetime import UTC, datetime
from types import SimpleNamespace
from uuid import uuid4

import pytest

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
