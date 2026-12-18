import logging
from fastapi import APIRouter, Request
from fastapi.responses import RedirectResponse
from authlib.integrations.starlette_client import OAuthError
from app.config import BASE_URL, FRONTEND_URL
from ..Service.oauth_service import oauth
from app.controllers.auth_controller import handle_login

router = APIRouter()
logger = logging.getLogger(__name__)


@router.get("/auth/google")
async def google_login(request: Request):
    redirect_uri = (
        f"{BASE_URL}/auth/google/callback"
        if BASE_URL
        else str(request.url_for("google_callback"))
    )
    return await oauth.google.authorize_redirect(request, redirect_uri)


@router.get("/auth/google/callback")
async def google_callback(request: Request):
    try:
        token = await oauth.google.authorize_access_token(request)
        user = token.get("userinfo")

        if not user:
            resp = await oauth.google.get(
                "https://www.googleapis.com/oauth2/v2/userinfo",
                token=token,
            )
            user = resp.json()

        return await handle_login("google", user)
    except OAuthError as exc:
        logger.warning("Google OAuth error: %s - %s", exc.error, exc.description)
        return RedirectResponse(
            url=f"{FRONTEND_URL}/login?error=google_oauth_failed",
            status_code=302,
        )
    except Exception as exc:
        logger.exception("Unexpected error during Google OAuth callback: %s", exc)
        return RedirectResponse(
            url=f"{FRONTEND_URL}/login?error=google_callback_error",
            status_code=302,
        )
