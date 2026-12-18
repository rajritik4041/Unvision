from datetime import date, datetime, timedelta
import re
from typing import Optional
import bcrypt
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, EmailStr, Field, field_validator
from app.database.connection import db

router = APIRouter()


class SignupModel(BaseModel):
    first_name: str
    last_name: Optional[str] = None
    username: Optional[str] = None
    email: EmailStr
    gender: Optional[str] = None
    password: str
    confirmPassword: str
    googleId: Optional[str] = None
    githubId: Optional[str] = None
    microsoftId: Optional[str] = None
    profilePic: Optional[str] = None
    date_of_birth: Optional[date] = None
    age: Optional[int] = None
    country: Optional[str] = None
    state: Optional[str] = None
    city: Optional[str] = None
    providers: Optional[str] = None
    token: Optional[str] = None
    otp: str
    isProfileComplete: bool = False
    createdAt: datetime = Field(default_factory=datetime.utcnow)

    @field_validator("first_name")
    @classmethod
    def validate_first_name(cls, v: str) -> str:
        cleaned = v.strip()
        if not (2 <= len(cleaned) <= 30) or not re.match(r"^[A-Za-z\s]+$", cleaned):
            raise ValueError("Invalid first name")
        return cleaned

    @field_validator("last_name")
    @classmethod
    def validate_last_name(cls, v: Optional[str]) -> Optional[str]:
        if v is None or v.strip() == "":
            return None
        cleaned = v.strip()
        if not (2 <= len(cleaned) <= 30) or not re.match(r"^[A-Za-z\s]+$", cleaned):
            raise ValueError("Invalid last name")
        return cleaned

    @field_validator("username")
    @classmethod
    def validate_username(cls, v: Optional[str]) -> Optional[str]:
        if v is None or v.strip() == "":
            return None
        cleaned = v.strip()
        if not re.match(r"^[a-zA-Z0-9_]{3,20}$", cleaned):
            raise ValueError("Username must be 3-20 characters (letters, numbers, underscores)")
        return cleaned

    @field_validator("password")
    @classmethod
    def validate_password(cls, v: str) -> str:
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

    @field_validator("confirmPassword")
    @classmethod
    def match_password(cls, v: str, info) -> str:
        if v != info.data.get("password"):
            raise ValueError("Passwords do not match")
        return v

    @field_validator("gender")
    @classmethod
    def validate_gender(cls, v: Optional[str]) -> Optional[str]:
        if v is None or v == "":
            return None
        if v not in ["Male", "Female", "Other"]:
            raise ValueError("Invalid gender")
        return v

    @field_validator("age")
    @classmethod
    def validate_age(cls, v: Optional[int], info) -> Optional[int]:
        if v is None:
            return None
        if v < 18:
            raise ValueError("Age must be at least 18")

        dob = info.data.get("date_of_birth")
        if dob:
            today = date.today()
            calculated_age = today.year - dob.year - ((today.month, today.day) < (dob.month, dob.day))
            if calculated_age != v:
                raise ValueError("Age mismatch with date of birth")

        return v


@router.post("/signup")
async def signup(user: SignupModel):
    email = user.email.strip().lower()

    if user.username:
        existing_username = await db.users.find_one({"username": user.username})
        if existing_username and existing_username.get("email") != email:
            raise HTTPException(
                status_code=400,
                detail={"username": "Username already exists"},
            )

    existing_email = await db.users.find_one({"email": email})

    # Fetch the most recent OTP for this email
    otp_record = await db.otps.find_one({"email": email}, sort=[("createdAt", -1)])
    if not otp_record:
        raise HTTPException(status_code=400, detail={"otp": "OTP not found"})

    created_time = otp_record.get("createdAt")
    if not created_time:
        raise HTTPException(status_code=400, detail={"otp": "OTP invalid"})

    if datetime.utcnow() - created_time > timedelta(minutes=5):
        raise HTTPException(status_code=400, detail={"otp": "OTP expired"})

    if str(otp_record["otp"]) != str(user.otp).strip():
        raise HTTPException(status_code=400, detail={"otp": "Invalid OTP"})

    hashed_password = bcrypt.hashpw(
        user.password.encode("utf-8"),
        bcrypt.gensalt(),
    ).decode("utf-8")

    if existing_email:
        providers = existing_email.get("providers") or existing_email.get("provider") or []
        if isinstance(providers, str):
            providers = [providers]

        if "local" in providers or existing_email.get("password"):
            raise HTTPException(
                status_code=400,
                detail={"email": "Email already exists"},
            )

        await db.users.update_one(
            {"email": email},
            {
                "$set": {
                    "password": hashed_password,
                    "username": user.username,
                    "first_name": user.first_name,
                    "last_name": user.last_name,
                    "gender": user.gender,
                    "date_of_birth": str(user.date_of_birth) if user.date_of_birth else None,
                    "age": user.age,
                    "country": user.country,
                    "state": user.state,
                    "city": user.city,
                },
                "$addToSet": {"providers": "local"},
            },
        )
        await db.otps.delete_many({"email": email})
        return {
            "success": True,
            "message": "Password set successfully. You can now login with email & password.",
        }

    new_user = {
        "first_name": user.first_name,
        "last_name": user.last_name,
        "username": user.username,
        "email": email,
        "gender": user.gender,
        "date_of_birth": str(user.date_of_birth) if user.date_of_birth else None,
        "age": user.age,
        "country": user.country,
        "state": user.state,
        "city": user.city,
        "password": hashed_password,
        "providers": ["local"],
        "isProfileComplete": True,
        "created_at": datetime.utcnow(),
        "createdAt": datetime.utcnow(),
    }
    await db.users.insert_one(new_user)
    await db.otps.delete_many({"email": email})

    return {
        "success": True,
        "message": "Signup successful",
    }
