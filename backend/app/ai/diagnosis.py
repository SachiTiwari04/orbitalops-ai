"""Domain models for the AI Diagnostic Engine."""

from dataclasses import dataclass
from datetime import datetime
from enum import Enum


class DiagnosticSeverity(str, Enum):
    """Severity level of the generated diagnosis."""
    INFO = "INFO"
    WARNING = "WARNING"
    CRITICAL = "CRITICAL"


@dataclass(frozen=True)
class SatelliteContext:
    """Lightweight immutable representation of a satellite for AI prompting.
    
    This abstracts away the underlying ORM or Pydantic representations,
    ensuring the prompt layer remains purely domain-driven and decoupled
    from the persistence layer.
    """
    id: str
    name: str
    norad_id: str
    cospar_id: str
    satellite_type: str
    orbit_type: str
    status: str


@dataclass(frozen=True)
class AIConfiguration:
    """Provider-independent configuration for the AI engine."""
    mode: str = "precise"
    temperature: float = 0.0
    max_tokens: int = 1024


@dataclass(frozen=True)
class DiagnosisResult:
    """Immutable, structured domain result of an AI diagnosis."""
    summary: str
    root_causes: list[str]
    recommendations: list[str]
    confidence: float  # Expected range: 0.0 to 1.0
    severity: DiagnosticSeverity
    generated_at: datetime
