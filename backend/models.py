from datetime import datetime
from typing import Optional, List, Dict, Any
from bson import ObjectId
from database import get_database


class Photo:
    """Photo model for MongoDB"""

    def __init__(
        self,
        filename: str,
        filepath: str,
        metadata: Dict[str, Any],
        created_at: Optional[datetime] = None
    ):
        self.filename = filename
        self.filepath = filepath
        self.metadata = metadata
        self.created_at = created_at or datetime.utcnow()

    async def save(self, db):
        """Save photo to database"""
        photo_dict = {
            "filename": self.filename,
            "filepath": self.filepath,
            "metadata": self.metadata,
            "created_at": self.created_at
        }
        result = await db.photos.insert_one(photo_dict)
        return result.inserted_id

    @staticmethod
    async def get_by_id(db, photo_id: str):
        """Get photo by ID"""
        if not ObjectId.is_valid(photo_id):
            return None
        return await db.photos.find_one({"_id": ObjectId(photo_id)})

    @staticmethod
    async def search(
        db,
        query: Optional[str] = None,
        limit: int = 20,
        skip: int = 0
    ) -> List[Dict]:
        """Search photos by metadata"""
        search_filter = {}

        if query:
            # Search in metadata fields using text search
            search_filter = {
                "$or": [
                    {"filename": {"$regex": query, "$options": "i"}},
                    {"metadata.description": {"$regex": query, "$options": "i"}},
                    {"metadata.tags": {"$regex": query, "$options": "i"}},
                    {"metadata.location": {"$regex": query, "$options": "i"}},
                    {"metadata.objects": {"$regex": query, "$options": "i"}},
                ]
            }

        cursor = db.photos.find(search_filter).sort("created_at", -1).skip(skip).limit(limit)
        photos = await cursor.to_list(length=limit)
        return photos

    @staticmethod
    async def count(db, query: Optional[str] = None) -> int:
        """Count photos matching query"""
        search_filter = {}

        if query:
            search_filter = {
                "$or": [
                    {"filename": {"$regex": query, "$options": "i"}},
                    {"metadata.description": {"$regex": query, "$options": "i"}},
                    {"metadata.tags": {"$regex": query, "$options": "i"}},
                    {"metadata.location": {"$regex": query, "$options": "i"}},
                    {"metadata.objects": {"$regex": query, "$options": "i"}},
                ]
            }

        return await db.photos.count_documents(search_filter)

    @staticmethod
    async def delete(db, photo_id: str):
        """Delete photo by ID"""
        if not ObjectId.is_valid(photo_id):
            raise ValueError("Invalid photo ID")
        await db.photos.delete_one({"_id": ObjectId(photo_id)})
