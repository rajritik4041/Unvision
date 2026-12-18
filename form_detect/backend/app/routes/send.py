from datetime import datetime, timedelta
import re
from typing import Optional
import bcrypt
from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import JSONResponse
from pydantic import BaseModel, EmailStr, field_validator
from app.database.connection import db
from .utils import verify_token


def _validate_strong_password(v: str) -> str:
    if len(v) < 8:
        raise ValueError("Password must be at least 8 characters")
    if not re.search(r"[A-Z]", v):
        raise ValueError("Must include uppercase letter")
    if not re.search(r"[a-z]", v):
        raise ValueError("Must include lowercase letter")
    if not re.search(r"[0-9]", v):
        raise ValueError("Must include number")
    if not re.search(r"[!@#$%^&*]", v):
        raise ValueError("Must include special character (!@#$%^&*)")
    return v


class ResetNewPasswordModel(BaseModel):
    email: Optional[EmailStr] = None
    newpassword: str
    confirmpassword: str
    oldpassword: str

    @field_validator("newpassword")
    @classmethod
    def validate_password(cls, v: str) -> str:
        return _validate_strong_password(v)

    @field_validator("confirmpassword")
    @classmethod
    def match_password(cls, v: str, info) -> str:
        if v != info.data.get("newpassword"):
            raise ValueError("Passwords do not match")
        return v


class ResetPasswordModel(BaseModel):
    email: EmailStr
    otp: str
    password: str
    confirmPassword: str

    @field_validator("otp", mode="before")
    @classmethod
    def coerce_otp(cls, v) -> str:
        return str(v).strip()

    @field_validator("password")
    @classmethod
    def validate_password(cls, v: str) -> str:
        return _validate_strong_password(v)

    @field_validator("confirmPassword")
    @classmethod
    def match_password(cls, v: str, info) -> str:
        if v != info.data.get("password"):
            raise ValueError("Passwords do not match")
        return v


class ResetLinkPasswordModel(BaseModel):
    password: str
    confirmPassword: Optional[str] = None

    @field_validator("password")
    @classmethod
    def validate_password(cls, v: str) -> str:
        return _validate_strong_password(v)

    @field_validator("confirmPassword")
    @classmethod
    def match_password(cls, v: Optional[str], info) -> Optional[str]:
        if v is not None and v != info.data.get("password"):
            raise ValueError("Passwords do not match")
        return v


router = APIRouter()


@router.post("/reset-password/{id}")
async def reset_password_by_link(id: str, data: ResetLinkPasswordModel):
    if not ObjectId.is_valid(id):
        raise HTTPException(status_code=400, detail="Invalid reset link")

    user_doc = await db.users.find_one({"_id": ObjectId(id)})
    if not user_doc:
        return JSONResponse(status_code=404, content={"success": False, "message": "Invalid user"})

    email = user_doc["email"].strip().lower()
    link_doc = await db.send_links.find_one({"email": email}, sort=[("createdAt", -1)])
    if not link_doc:
        return JSONResponse(status_code=400, content={"success": False, "message": "Reset link expired or invalid"})

    created_time = link_doc.get("createdAt")
    if not created_time or datetime.utcnow() - created_time > timedelta(minutes=10):
        await db.send_links.delete_many({"email": email})
        return JSONResponse(status_code=400, content={"success": False, "message": "Reset link expired"})

    hashed_password = bcrypt.hashpw(data.password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")
    await db.users.update_one({"_id": ObjectId(id)}, {"$set": {"password": hashed_password}})
    await db.send_links.delete_many({"email": email})

    return {"success": True, "message": "Password updated"}


@router.post("/reset-password")
async def reset_password_by_otp(data: ResetPasswordModel):
    email = data.email.strip().lower()
    otp_record = await db.send_otps.find_one({"email": email}, sort=[("createdAt", -1)])

    if not otp_record:
        raise HTTPException(status_code=400, detail={"otp": "OTP not found"})

    created_time = otp_record.get("createdAt")
    if not created_time:
        raise HTTPException(status_code=400, detail={"otp": "OTP invalid"})

    if datetime.utcnow() - created_time > timedelta(minutes=5):
        raise HTTPException(status_code=400, detail={"otp": "OTP expired"})

    if str(otp_record["otp"]) != str(data.otp):
        raise HTTPException(status_code=400, detail={"otp": "Invalid OTP"})

    hashed_password = bcrypt.hashpw(data.password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")
    await db.users.update_one({"email": email}, {"$set": {"password": hashed_password}})
    await db.send_otps.delete_many({"email": email})

    return {"success": True, "message": "Password updated successfully"}


async def _handle_change_password(data: ResetNewPasswordModel, user: dict):
    email = user.get("email", "").strip().lower()
    if data.email and data.email.strip().lower() != email:
        raise HTTPException(status_code=403, detail="Forbidden")

    stored_password = user.get("password")
    if not stored_password:
        return JSONResponse(
            status_code=400,
            content={"success": False, "message": "No local password set for this account. Use OTP or link reset."},
        )

    if not bcrypt.checkpw(data.oldpassword.encode("utf-8"), stored_password.encode("utf-8")):
        return JSONResponse(
            status_code=400,
            content={"success": False, "message": "Old password does not match"},
        )

    hashed_password = bcrypt.hashpw(data.newpassword.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")
    await db.users.update_one({"email": email}, {"$set": {"password": hashed_password}})

    return {"success": True, "message": "Password updated"}


@router.post("/profile/reset-password/oldpassword")
async def reset_password_old(data: ResetNewPasswordModel, user=Depends(verify_token)):
    return await _handle_change_password(data, user)


@router.post("/profile/reset-pasword/oldpassword")
async def reset_password_old_legacy(data: ResetNewPasswordModel, user=Depends(verify_token)):
    return await _handle_change_password(data, user)
