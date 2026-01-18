from motor.motor_asyncio import AsyncIOMotorClient
from pymongo import MongoClient
from typing import Optional
import os
from dotenv import load_dotenv

load_dotenv()

# MongoDB connection
_client: Optional[AsyncIOMotorClient] = None
_database = None


def get_database():
    """Get MongoDB database instance"""
    global _client, _database

    if _database is None:
        mongodb_url = os.getenv("MONGODB_URL", "mongodb://localhost:27017")
        database_name = os.getenv("MONGODB_DATABASE", "photo_grouping")

        _client = AsyncIOMotorClient(mongodb_url)
        _database = _client[database_name]

    return _database


async def close_database():
    """Close MongoDB connection"""
    global _client
    if _client:
        _client.close()
