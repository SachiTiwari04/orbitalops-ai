"""AI Configuration Loader.

Provides a lightweight, explicit configuration loader for AI components,
loading strictly from environment variables without introducing heavy
dependencies like Pydantic BaseSettings in the pure domain layer.
"""

import os
from dataclasses import dataclass


@dataclass(frozen=True)
class AIConfig:
    """Project-specific configuration for the AI Providers."""
    api_key: str
    model: str
    temperature: float
    max_output_tokens: int

    @classmethod
    def load_from_env(cls) -> "AIConfig":
        """Load the configuration safely from environment variables.
        
        Returns:
            An instance of AIConfig.
            
        Raises:
            ValueError: If a required configuration is missing.
        """
        api_key = os.getenv("GEMINI_API_KEY")
        if not api_key:
            raise ValueError("Missing required environment variable: GEMINI_API_KEY")

        model = os.getenv("GEMINI_MODEL", "gemini-2.5-pro")
        
        try:
            temperature = float(os.getenv("GEMINI_TEMPERATURE", "0.0"))
        except ValueError:
            temperature = 0.0

        try:
            max_tokens = int(os.getenv("GEMINI_MAX_OUTPUT_TOKENS", "1024"))
        except ValueError:
            max_tokens = 1024

        return cls(
            api_key=api_key,
            model=model,
            temperature=temperature,
            max_output_tokens=max_tokens,
        )
