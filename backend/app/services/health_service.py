from app.core.constants import APP_VERSION


def get_backend_health() -> dict[str, str]:
    """Return backend application health information."""
    response = {
        "status": "healthy",
        "message": "OrbitalOps AI backend is running successfully.",
        "version": APP_VERSION,
    }
    return response
