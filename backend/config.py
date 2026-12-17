import os
from pathlib import Path
from typing import List
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent

# Load .env file if present (local development); cloud environments inject env vars directly
env_path = BASE_DIR / ".env"
if env_path.exists():
    load_dotenv(dotenv_path=env_path)

# Supabase Credentials (from environment variables only)
SUPABASE_URL = os.getenv("SUPABASE_URL", "").strip().rstrip("/")
SUPABASE_PUBLISHABLE_KEY = os.getenv("SUPABASE_PUBLISHABLE_KEY", "").strip()
SUPABASE_SERVICE_ROLE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "").strip()
SUPABASE_STORAGE_BUCKET = os.getenv("SUPABASE_STORAGE_BUCKET", "ewaste-images").strip()

# Gemini AI Credentials (from environment variables only)
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "").strip()
GEMINI_MODEL_ID = os.getenv("GEMINI_MODEL_ID", "").strip()
GEMINI_FALLBACK_MODEL_ID = os.getenv("GEMINI_FALLBACK_MODEL_ID", "gemini-2.5-flash").strip()

# JWT Authentication
JWT_SECRET = os.getenv("JWT_SECRET", "ecoloop-local-jwt-secret-change-in-prod")
JWT_ALGORITHM = os.getenv("JWT_ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "1440"))

# Server Settings
HOST = os.getenv("HOST", "0.0.0.0")
PORT = int(os.getenv("PORT", "8000"))

_railway_domain = os.getenv("RAILWAY_PUBLIC_DOMAIN", "").strip()
_configured_frontend = os.getenv("FRONTEND_URL", "").strip().rstrip("/")
if _configured_frontend and "localhost" not in _configured_frontend and "127.0.0.1" not in _configured_frontend:
    FRONTEND_URL = _configured_frontend
elif _railway_domain:
    FRONTEND_URL = f"https://{_railway_domain}"
else:
    FRONTEND_URL = _configured_frontend or "http://localhost:5173"

# Persistent data directory (supports Railway Volumes mounted at /app/data via DATA_DIR)
DATA_DIR = Path(os.getenv("DATA_DIR", str(BASE_DIR)))
DATA_DIR.mkdir(parents=True, exist_ok=True)
DB_FILE = DATA_DIR / "ecoloop.db"

# Local storage buffer when Supabase Storage is unreachable
UPLOADS_DIR = DATA_DIR / "uploads"
UPLOADS_DIR.mkdir(parents=True, exist_ok=True)

# Built React frontend directory for unified container serving
STATIC_DIR = Path(os.getenv("STATIC_DIR", str(BASE_DIR.parent / "frontend" / "dist")))


def get_missing_credentials() -> List[str]:
    """Returns exact names of any required credentials that are missing."""
    required = {
        "SUPABASE_URL": SUPABASE_URL,
        "SUPABASE_PUBLISHABLE_KEY": SUPABASE_PUBLISHABLE_KEY,
        "SUPABASE_SERVICE_ROLE_KEY": SUPABASE_SERVICE_ROLE_KEY,
        "GEMINI_API_KEY": GEMINI_API_KEY,
        "GEMINI_MODEL_ID": GEMINI_MODEL_ID,
    }
    return [name for name, val in required.items() if not val]
