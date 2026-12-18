from fastapi import APIRouter, Depends
from app.routes.utils import verify_token

router = APIRouter()


@router.get("/users")
async def get_current_user(user=Depends(verify_token)):
    """Return only the authenticated user's basic safe record."""
    return [
        {
            "id": str(user["_id"]),
            "email": user.get("email"),
            "first_name": user.get("first_name"),
            "last_name": user.get("last_name"),
            "username": user.get("username"),
        }
    ]
