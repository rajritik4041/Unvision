from datetime import datetime
from fastapi.responses import RedirectResponse
from app.config import FRONTEND_URL, IS_PRODUCTION
from app.database.connection import db
from ..routes.utils import create_token


async def handle_login(provider: str, user: dict):
    email = user.get("email")
    if not email:
        return RedirectResponse(
            url=f"{FRONTEND_URL}/login?error=email_not_found",
            status_code=302,
        )

    email = email.strip().lower()

    user_data = {
        "first_name": user.get("given_name") or user.get("name") or user.get("login") or user.get("displayName"),
        "last_name": user.get("family_name"),
        "profilePic": user.get("picture") or user.get("avatar_url"),
    }

    provider_ids = {
        "googleId": user.get("sub") if provider == "google" else None,
        "githubId": str(user.get("id")) if provider == "github" else None,
        "microsoftId": user.get("id") if provider == "microsoft" else None,
    }

    db_user = await db.users.find_one({"email": email})

    if not db_user:
        new_user = {
            "first_name": user_data.get("first_name"),
            "last_name": user_data.get("last_name"),
            "username": email.split("@")[0],
            "email": email,
            "gender": None,
            "password": None,
            "googleId": provider_ids["googleId"],
            "githubId": provider_ids["githubId"],
            "microsoftId": provider_ids["microsoftId"],
            "profilePic": user_data.get("profilePic"),
            "date_of_birth": None,
            "age": None,
            "country": None,
            "state": None,
            "city": None,
            "providers": [provider],
            "token": None,
            "isProfileComplete": False,
            "createdAt": datetime.utcnow(),
            "last_login": datetime.utcnow(),
        }
        await db.users.insert_one(new_user)
    else:
        update_fields = {}

        existing_providers = db_user.get("providers") or []
        if isinstance(existing_providers, str):
            existing_providers = [existing_providers]
        if provider not in existing_providers:
            update_fields["providers"] = existing_providers + [provider]

        for key, value in provider_ids.items():
            if value and not db_user.get(key):
                update_fields[key] = value

        for key, value in user_data.items():
            if value and not db_user.get(key):
                update_fields[key] = value

        update_fields["last_login"] = datetime.utcnow()

        if update_fields:
            await db.users.update_one({"email": email}, {"$set": update_fields})

    token = create_token({"email": email})
    response = RedirectResponse(
        url=f"{FRONTEND_URL}/profile/home?token={token}",
        status_code=302,
    )
    response.set_cookie(
        key="token",
        value=token,
        httponly=True,
        max_age=60 * 60 * 24,
        path="/",
        samesite="none" if IS_PRODUCTION else "lax",
        secure=IS_PRODUCTION,
    )
    return response
