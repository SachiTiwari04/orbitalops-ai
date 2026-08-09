from dotenv import load_dotenv
from fastapi import FastAPI

# Load .env file at application startup
load_dotenv()

from app.api.health import router as health_router
from app.api.satellite import router as satellite_router
from app.api.telemetry import router as telemetry_router
from app.api.ground_station import router as ground_station_router
from app.api.digital_twin import router as digital_twin_router
from app.api.ai import router as ai_router
from app.core.constants import APP_VERSION


app = FastAPI(
    title="OrbitalOps AI",
    description="AI-powered Mission Operations Platform",
    version=APP_VERSION,
)

app.include_router(health_router)
app.include_router(satellite_router)
app.include_router(telemetry_router)
app.include_router(ground_station_router)
app.include_router(digital_twin_router)
app.include_router(ai_router)


@app.get("/")
def read_root() -> dict[str, str]:
    return {"message": "Welcome to OrbitalOps AI"}
