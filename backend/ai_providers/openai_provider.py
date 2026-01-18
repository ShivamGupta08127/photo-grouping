import base64
import os
from typing import Dict, Any
from openai import AsyncOpenAI
from ai_interface import AIModelProvider


class OpenAIProvider(AIModelProvider):
    """OpenAI GPT-4 Vision provider for image metadata extraction"""

    def __init__(self):
        api_key = os.getenv("OPENAI_API_KEY")
        if not api_key:
            raise ValueError("OPENAI_API_KEY environment variable is required")
        self.client = AsyncOpenAI(api_key=api_key)

    async def extract_metadata(self, image_path: str) -> Dict[str, Any]:
        """Extract metadata from image using OpenAI GPT-4 Vision"""
        # Read and encode image
        with open(image_path, "rb") as image_file:
            base64_image = base64.b64encode(image_file.read()).decode("utf-8")

        # Prepare prompt for metadata extraction
        prompt = """Analyze this image and extract the following metadata in JSON format:
{
  "description": "A detailed description of the image",
  "tags": ["tag1", "tag2", "tag3"],
  "location": "Location if visible (city, country, landmark, etc.)",
  "objects": ["object1", "object2"],
  "people": ["description of people if any"],
  "colors": ["dominant colors"],
  "time_of_day": "morning/afternoon/evening/night",
  "weather": "weather conditions if visible",
  "scene_type": "indoor/outdoor/nature/urban/etc",
  "camera_angle": "description of camera angle"
}

Return ONLY valid JSON, no additional text."""

        try:
            response = await self.client.chat.completions.create(
                model="gpt-4o",
                messages=[
                    {
                        "role": "user",
                        "content": [
                            {"type": "text", "text": prompt},
                            {
                                "type": "image_url",
                                "image_url": {
                                    "url": f"data:image/jpeg;base64,{base64_image}"
                                }
                            }
                        ]
                    }
                ],
                max_tokens=1000
            )

            # Parse response
            response_text = response.choices[0].message.content.strip()
            
            # Try to extract JSON from response (in case there's extra text)
            import json
            import re
            
            # Find JSON object in response
            json_match = re.search(r'\{.*\}', response_text, re.DOTALL)
            if json_match:
                metadata = json.loads(json_match.group())
            else:
                # Fallback: try to parse entire response
                metadata = json.loads(response_text)

            # Add file info
            metadata["extracted_by"] = "openai-gpt-4o"
            
            return metadata

        except Exception as e:
            # Fallback metadata if AI fails
            return {
                "description": "Metadata extraction failed",
                "tags": [],
                "location": "",
                "objects": [],
                "people": [],
                "colors": [],
                "error": str(e),
                "extracted_by": "openai-gpt-4o"
            }
