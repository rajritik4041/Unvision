import logging
import certifi
from motor.motor_asyncio import AsyncIOMotorClient
from app.config import MONGO_URI

logger = logging.getLogger(__name__)

if not MONGO_URI:
    raise RuntimeError("MONGO_URI environment variable is not set.")

client = AsyncIOMotorClient(
    MONGO_URI,
    tls=True,
    tlsCAFile=certifi.where(),
    serverSelectionTimeoutMS=10000,
)

db = client["test"]


async def ensure_indexes() -> None:
    """Create non-destructive indexes on frequently queried collections."""
    try:
        await db.users.create_index("email", unique=True, background=True)
        await db.users.create_index("username", unique=True, sparse=True, background=True)
        await db.otps.create_index("email", background=True)
        await db.otps.create_index("createdAt", expireAfterSeconds=300, background=True)
        await db.send_otps.create_index("email", background=True)
        await db.send_otps.create_index("createdAt", expireAfterSeconds=300, background=True)
        await db.send_links.create_index("email", background=True)
        await db.send_links.create_index("createdAt", expireAfterSeconds=600, background=True)
        await db.History.create_index([("user_id", 1), ("created_at", -1)], background=True)
        await db.chat_collection.create_index([("user_id", 1), ("chat_id", 1), ("created_at", 1)], background=True)
    except Exception as exc:
        logger.warning("Database index creation warning: %s", exc)
