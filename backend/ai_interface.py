from abc import ABC, abstractmethod
from typing import Dict, Any
from pathlib import Path


class AIModelProvider(ABC):
    """Abstract base class for AI model providers"""

    @abstractmethod
    async def extract_metadata(self, image_path: str) -> Dict[str, Any]:
        """
        Extract metadata from an image
        
        Args:
            image_path: Path to the image file
            
        Returns:
            Dictionary containing extracted metadata
        """
        pass


class AIModelInterface:
    """Interface for AI model that extracts metadata from photos"""

    def __init__(self, provider: AIModelProvider):
        """
        Initialize with an AI provider
        
        Args:
            provider: An instance of AIModelProvider
        """
        self.provider = provider

    async def extract_metadata(self, image_path: str) -> Dict[str, Any]:
        """
        Extract metadata from a photo using the configured AI provider
        
        Args:
            image_path: Path to the image file
            
        Returns:
            Dictionary containing extracted metadata
        """
        if not Path(image_path).exists():
            raise FileNotFoundError(f"Image not found: {image_path}")

        metadata = await self.provider.extract_metadata(image_path)
        return metadata
