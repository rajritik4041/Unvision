from fastapi import APIRouter
from fastapi.responses import JSONResponse
from app.config import IS_PRODUCTION

router = APIRouter()


@router.post("/logout")
def logout():
    response = JSONResponse(
        content={
            "success": True,
            "message": "Logged out",
        }
    )
    cookie_kwargs = {
        "path": "/",
        "samesite": "none" if IS_PRODUCTION else "lax",
        "secure": IS_PRODUCTION,
    }
    response.delete_cookie(key="token", **cookie_kwargs)
    response.delete_cookie(key="session", **cookie_kwargs)
    return response
