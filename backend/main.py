from fastapi import FastAPI, UploadFile, File, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from typing import List, Optional
import os
from dotenv import load_dotenv
import shutil
from pathlib import Path

from database import get_database
from models import Photo
from ai_interface import AIModelInterface
from ai_providers.openai_provider import OpenAIProvider

load_dotenv()

app = FastAPI(title="Photo Grouping API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize AI model
try:
    ai_provider = OpenAIProvider()
    ai_interface = AIModelInterface(ai_provider)
except ValueError as e:
    print(f"Warning: {e}")
    print("AI provider not initialized. Please set OPENAI_API_KEY in .env file.")
    ai_provider = None
    ai_interface = None

# Create uploads directory
UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

# Mount static files directory for serving uploaded images
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")


@app.on_event("startup")
async def startup_event():
    """Initialize database connection on startup"""
    get_database()


class PhotoResponse(BaseModel):
    id: str
    filename: str
    filepath: str
    metadata: dict
    created_at: str

    class Config:
        from_attributes = True


class SearchResponse(BaseModel):
    photos: List[PhotoResponse]
    total: int


@app.post("/api/photos/upload", response_model=PhotoResponse)
async def upload_photo(file: UploadFile = File(...)):
    """Upload a photo and extract metadata using AI"""
    filepath = None
    try:
        # Validate file type
        if not file.content_type or not file.content_type.startswith("image/"):
            raise HTTPException(status_code=400, detail="File must be an image")

        if not ai_interface:
            raise HTTPException(
                status_code=500,
                detail="AI provider not initialized. Please set OPENAI_API_KEY in .env file."
            )

        # Save file
        filepath = UPLOAD_DIR / file.filename
        with open(filepath, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        # Extract metadata using AI
        metadata = await ai_interface.extract_metadata(str(filepath))

        # Save to database
        db = get_database()
        photo = Photo(
            filename=file.filename,
            filepath=str(filepath),
            metadata=metadata
        )
        photo_id = await photo.save(db)

        return PhotoResponse(
            id=str(photo_id),
            filename=photo.filename,
            filepath=photo.filepath,
            metadata=photo.metadata,
            created_at=photo.created_at.isoformat()
        )
    except HTTPException:
        raise
    except Exception as e:
        # Clean up file on error
        if filepath and filepath.exists():
            filepath.unlink()
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/photos", response_model=SearchResponse)
async def search_photos(
    query: Optional[str] = Query(None, description="Search query for metadata"),
    limit: int = Query(20, ge=1, le=100),
    skip: int = Query(0, ge=0)
):
    """Search photos by metadata"""
    try:
        db = get_database()
        photos = await Photo.search(db, query, limit, skip)
        total = await Photo.count(db, query)

        photo_responses = [
            PhotoResponse(
                id=str(photo["_id"]),
                filename=photo["filename"],
                filepath=photo["filepath"],
                metadata=photo["metadata"],
                created_at=photo["created_at"].isoformat()
            )
            for photo in photos
        ]

        return SearchResponse(photos=photo_responses, total=total)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/photos/{photo_id}", response_model=PhotoResponse)
async def get_photo(photo_id: str):
    """Get a specific photo by ID"""
    try:
        db = get_database()
        photo = await Photo.get_by_id(db, photo_id)
        if not photo:
            raise HTTPException(status_code=404, detail="Photo not found")

        return PhotoResponse(
            id=str(photo["_id"]),
            filename=photo["filename"],
            filepath=photo["filepath"],
            metadata=photo["metadata"],
            created_at=photo["created_at"].isoformat()
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.delete("/api/photos/{photo_id}")
async def delete_photo(photo_id: str):
    """Delete a photo"""
    try:
        db = get_database()
        photo = await Photo.get_by_id(db, photo_id)
        if not photo:
            raise HTTPException(status_code=404, detail="Photo not found")

        # Delete file
        filepath = Path(photo["filepath"])
        if filepath.exists():
            filepath.unlink()

        # Delete from database
        await Photo.delete(db, photo_id)
        return {"message": "Photo deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
