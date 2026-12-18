from datetime import datetime
import io
import logging
import os
import re
import uuid
from fastapi import APIRouter, Depends, File, Form, HTTPException, Request, UploadFile, status
import httpx
from PIL import Image, UnidentifiedImageError
from app.database.connection import db
from .utils import verify_token

router = APIRouter()
logger = logging.getLogger(__name__)

MAX_UPLOAD_BYTES = int(os.getenv("MAX_UPLOAD_BYTES", str(20 * 1024 * 1024)))  # default: 20MB
MAX_AVATAR_BYTES = 5 * 1024 * 1024  # 5MB
ALLOWED_IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".avif"}
MODEL_API_BASE = os.getenv("MODEL_API_BASE", "https://model-vd02.onrender.com").rstrip("/")
MODEL_API_TOKEN = os.getenv("MODEL_API_TOKEN")

APP_DIR = os.path.dirname(os.path.abspath(__file__))             # .../backend/app/routes
BACKEND_DIR = os.path.abspath(os.path.join(APP_DIR, "..", "..")) # .../backend
UPLOADS_DIR = os.path.join(BACKEND_DIR, "uploads")               # .../backend/uploads

history_collection = db["History"]


def serialize_user(user: dict) -> dict:
    return {
        "_id": str(user.get("_id")) if user.get("_id") else None,
        "first_name": user.get("first_name"),
        "last_name": user.get("last_name"),
        "username": user.get("username"),
        "email": user.get("email"),
        "gender": user.get("gender"),
        "date_of_birth": user.get("date_of_birth"),
        "age": user.get("age"),
        "profilePic": user.get("profilePic"),
        "country": user.get("country"),
        "state": user.get("state"),
        "city": user.get("city"),
        "Bio": user.get("Bio"),
        "created_at": str(user.get("created_at") or user.get("createdAt")) if (user.get("created_at") or user.get("createdAt")) else None,
    }


@router.get("/profile/home")
async def home(user=Depends(verify_token)):
    return {"success": True, "user": serialize_user(user)}


@router.get("/profile/settings/Update")
async def get_profile_update(user=Depends(verify_token)):
    return {"success": True, "user": serialize_user(user)}


@router.get("/profile/home/contactus")
async def contact_profile(user=Depends(verify_token)):
    return {"success": True, "user": {"email": user.get("email")}}


async def _read_upload_limited(file: UploadFile, max_bytes: int) -> bytes:
    total = 0
    chunks: list[bytes] = []
    while True:
        chunk = await file.read(1024 * 1024)
        if not chunk:
            break
        total += len(chunk)
        if total > max_bytes:
            raise HTTPException(
                status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                detail=f"File too large. Max allowed is {max_bytes // (1024 * 1024)}MB.",
            )
        chunks.append(chunk)
    return b"".join(chunks)


@router.post("/profile/set")
async def update_profile(
    user=Depends(verify_token),
    first_name: str = Form(None),
    last_name: str = Form(None),
    username: str = Form(None),
    Bio: str = Form(None),
    date_of_birth: str = Form(None),
    age: int = Form(None),
    country: str = Form(None),
    state: str = Form(None),
    city: str = Form(None),
    gender: str = Form(None),
    file: UploadFile = File(None),
):
    email = user.get("email")
    update_data: dict = {}

    if first_name is not None and first_name.strip() != "":
        cleaned_first = first_name.strip()
        if not (2 <= len(cleaned_first) <= 30):
            raise HTTPException(status_code=400, detail="First name must be 2-30 characters.")
        update_data["first_name"] = cleaned_first

    if last_name is not None:
        update_data["last_name"] = last_name.strip() or None

    if username is not None and username.strip() != "":
        cleaned_username = username.strip()
        if not re.match(r"^[a-zA-Z0-9_]{3,20}$", cleaned_username):
            raise HTTPException(status_code=400, detail="Username must be 3-20 alphanumeric/underscore characters.")
        existing = await db.users.find_one({"username": cleaned_username, "email": {"$ne": email}})
        if existing:
            raise HTTPException(status_code=400, detail="Username is already taken.")
        update_data["username"] = cleaned_username

    if Bio is not None:
        update_data["Bio"] = Bio.strip()[:300]

    if date_of_birth is not None:
        update_data["date_of_birth"] = date_of_birth.strip() or None

    if age is not None:
        if age < 18 or age > 120:
            raise HTTPException(status_code=400, detail="Age must be between 18 and 120.")
        update_data["age"] = age

    if country is not None:
        update_data["country"] = country.strip() or None
    if state is not None:
        update_data["state"] = state.strip() or None
    if city is not None:
        update_data["city"] = city.strip() or None

    if gender is not None and gender != "":
        if gender not in {"Male", "Female", "Other"}:
            raise HTTPException(status_code=400, detail="Invalid gender value.")
        update_data["gender"] = gender

    if file and file.filename:
        ext = os.path.splitext(file.filename)[1].lower()
        if ext not in ALLOWED_IMAGE_EXTENSIONS:
            raise HTTPException(status_code=415, detail="Unsupported image format.")
        contents = await _read_upload_limited(file, MAX_AVATAR_BYTES)
        if not contents:
            raise HTTPException(status_code=400, detail="Empty image file.")
        try:
            with Image.open(io.BytesIO(contents)) as im:
                im.verify()
        except Exception:
            raise HTTPException(status_code=400, detail="Invalid image file.")

        os.makedirs(UPLOADS_DIR, exist_ok=True)
        safe_filename = f"{uuid.uuid4().hex}{ext}"
        disk_path = os.path.join(UPLOADS_DIR, safe_filename)
        with open(disk_path, "wb") as f:
            f.write(contents)
        update_data["profilePic"] = f"uploads/{safe_filename}"

    update_data["updated_at"] = datetime.utcnow()

    await db.users.update_one({"email": email}, {"$set": update_data})
    updated_user = await db.users.find_one({"email": email})

    return {"success": True, "user": serialize_user(updated_user)}


@router.post("/predict")
async def predict(
    request: Request,
    file: UploadFile = File(...),
    user=Depends(verify_token),
):
    if not file or not file.filename:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No file provided.")

    if file.content_type and not file.content_type.startswith("image/"):
        raise HTTPException(status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE, detail="Only image uploads are supported.")

    contents = await _read_upload_limited(file, MAX_UPLOAD_BYTES)
    if not contents:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Empty file.")

    try:
        with Image.open(io.BytesIO(contents)) as im:
            im.convert("RGB")
    except UnidentifiedImageError:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid image file.")
    except Exception as e:
        logger.exception("Image decode failed: %s", e)
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Could not read image.")

    headers: dict[str, str] = {}
    if MODEL_API_TOKEN:
        headers["Authorization"] = f"Bearer {MODEL_API_TOKEN}"
    else:
        auth_header = request.headers.get("authorization")
        if auth_header:
            headers["Authorization"] = auth_header

    try:
        async with httpx.AsyncClient(timeout=60.0) as client:
            resp = await client.post(
                f"{MODEL_API_BASE}/predict",
                headers=headers,
                files={
                    "file": (
                        os.path.basename(file.filename),
                        contents,
                        file.content_type or "application/octet-stream",
                    )
                },
            )
            resp.raise_for_status()
            result = resp.json()
    except httpx.HTTPStatusError as e:
        detail: object = "Model API request failed."
        try:
            detail = e.response.json()
        except Exception:
            detail = e.response.text or detail
        logger.error("Model API error: %s", detail)
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=detail)
    except Exception as e:
        logger.exception("Model API call failed: %s", e)
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Prediction service unavailable. Please try again.",
        )

    label = result.get("label")
    confidence = result.get("confidence")
    if label is None or confidence is None:
        logger.error("Unexpected model API response: %s", result)
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Unexpected response from prediction service.",
        )

    confidence = float(confidence)

    await history_collection.insert_one(
        {
            "user_id": str(user["_id"]),
            "label": label,
            "confidence": confidence,
            "created_at": datetime.utcnow(),
        }
    )

    return {"label": label, "confidence": confidence}


@router.get("/history")
async def get_history(user=Depends(verify_token)):
    user_id = user.get("_id")
    if not user_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid user session")

    uid_str = str(user_id)
    data = await history_collection.find({"user_id": uid_str}).sort("created_at", -1).to_list(length=100)
    for item in data:
        item["_id"] = str(item["_id"])
    return data
