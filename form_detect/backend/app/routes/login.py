from fastapi import APIRouter, Response
from pydantic import BaseModel, EmailStr
from fastapi.responses import JSONResponse
import bcrypt
from app.database.connection import db
from app.config import IS_PRODUCTION
from app.routes.utils import create_token

router = APIRouter()


class LoginModel(BaseModel):
    email: EmailStr
    password: str


@router.post("/login")
async def login(user: LoginModel, response: Response):
    email = user.email.strip().lower()
    db_user = await db.users.find_one({"email": email})

    if not db_user:
        return JSONResponse(status_code=400, content={"success": False, "message": "Invalid email or password"})

    stored_password = db_user.get("password")
    if not stored_password:
        return JSONResponse(
            status_code=400,
            content={"success": False, "message": "This account uses social login. Please sign in with Google or reset your password."},
        )

    if not bcrypt.checkpw(user.password.encode("utf-8"), stored_password.encode("utf-8")):
        return JSONResponse(status_code=400, content={"success": False, "message": "Invalid email or password"})

    token = create_token({"email": email})
    response.set_cookie(
        key="token",
        value=token,
        httponly=True,
        max_age=60 * 60 * 24,
        path="/",
        samesite="none" if IS_PRODUCTION else "lax",
        secure=IS_PRODUCTION,
    )

    return {"success": True, "token": token}
