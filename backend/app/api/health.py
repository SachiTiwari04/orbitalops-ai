from fastapi import APIRouter

from app.services.health_service import get_backend_health


router = APIRouter(tags=["Health"])


@router.get("/health")
def read_backend_health() -> dict[str, str]:
    """Return backend application health status."""
    return get_backend_health()
