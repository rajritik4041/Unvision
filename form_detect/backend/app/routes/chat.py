from datetime import datetime
import uuid
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from app.chatbot.bot import get_bot_response
from app.database.connection import db
from .utils import verify_token

router = APIRouter()


class ChatRequest(BaseModel):
    message: str
    chat_id: str | None = None


@router.post("/chat")
async def chat(data: ChatRequest, user=Depends(verify_token)):
    user_id = str(user["_id"])
    message = data.message.strip()
    if not message:
        raise HTTPException(status_code=400, detail="Message cannot be empty")

    chat_id = data.chat_id or str(uuid.uuid4())
    response = get_bot_response(message)

    await db.chat_collection.insert_one(
        {
            "chat_id": chat_id,
            "user_id": user_id,
            "message": message,
            "response": response,
            "created_at": datetime.utcnow(),
        }
    )

    return {
        "chat_id": chat_id,
        "message": message,
        "response": response,
    }


@router.get("/chat/{chat_id}")
async def get_chat(chat_id: str, user=Depends(verify_token)):
    user_id = str(user["_id"])
    chats = (
        await db.chat_collection.find(
            {"user_id": user_id, "chat_id": chat_id},
            {"_id": 0},
        )
        .sort("created_at", 1)
        .to_list(100)
    )
    return chats


@router.delete("/chat/{chat_id}")
async def delete_chat(chat_id: str, user=Depends(verify_token)):
    user_id = str(user["_id"])
    await db.chat_collection.delete_many({"user_id": user_id, "chat_id": chat_id})
    return {"success": True, "message": "Chat deleted"}


@router.get("/chats")
async def get_all_chats(user=Depends(verify_token)):
    user_id = str(user["_id"])
    chats = await db.chat_collection.aggregate(
        [
            {"$match": {"user_id": user_id}},
            {"$sort": {"created_at": 1}},
            {
                "$group": {
                    "_id": "$chat_id",
                    "last_message": {"$last": "$message"},
                    "created_at": {"$last": "$created_at"},
                }
            },
            {"$sort": {"created_at": -1}},
        ]
    ).to_list(100)

    return [
        {
            "chat_id": c["_id"],
            "last_message": c["last_message"],
            "created_at": c["created_at"],
        }
        for c in chats
    ]
