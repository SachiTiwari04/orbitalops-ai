from fastapi import FastAPI

from app.api.health import router as health_router
from app.core.constants import APP_VERSION


app = FastAPI(
    title="OrbitalOps AI",
    description="AI-powered Mission Operations Platform",
    version=APP_VERSION,
)

app.include_router(health_router)


@app.get("/")
def read_root() -> dict[str, str]:
    return {"message": "Welcome to OrbitalOps AI"}
