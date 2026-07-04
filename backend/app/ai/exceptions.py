"""AI Diagnostic Engine Exceptions."""

class AIError(Exception):
    """Base exception for all AI diagnostic engine errors."""
    pass


class ProviderUnavailableError(AIError):
    """Raised when the requested AI provider is offline or unreachable."""
    pass


class PromptGenerationError(AIError):
    """Raised when an error occurs during prompt construction."""
    pass


class InvalidDiagnosisError(AIError):
    """Raised when a provider returns a malformed or invalid diagnosis."""
    pass
