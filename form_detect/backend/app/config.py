import os
from pathlib import Path
from dotenv import load_dotenv

env_path = Path(__file__).resolve().parent / ".env"
load_dotenv(dotenv_path=env_path)

SECRET_KEY = os.getenv("SECRET_KEY") or os.getenv("NEXTAUTH_SECRET") or "dev-only-change-me-in-production"
SESSION_SECRET_KEY = os.getenv("SESSION_SECRET_KEY") or SECRET_KEY
ALGORITHM = os.getenv("JWT_ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "1440"))

MONGO_URI = os.getenv("MONGO_URI") or os.getenv("MONGO_URL") or ""
FRONTEND_URL = os.getenv("FRONTEND_URL", "https://www.apnawebtech.online").rstrip("/")
BASE_URL = os.getenv("BASE_URL", "https://api.apnawebtech.online").rstrip("/")
ENVIRONMENT = os.getenv("ENVIRONMENT", "development").lower()
IS_PRODUCTION = ENVIRONMENT == "production" or FRONTEND_URL.startswith("https://")
