import os
from dotenv import load_dotenv


load_dotenv()

ADMIN_EMAIL = "divyams2937@gmail.com"


class Config:
    ENVIRONMENT = os.getenv("FLASK_ENV", "development").lower()
    LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO").upper()
    CORS_ALLOWED_ORIGINS = os.getenv("CORS_ALLOWED_ORIGINS", "*")
    MAX_CONTENT_LENGTH_BYTES = int(os.getenv("MAX_CONTENT_LENGTH_BYTES", "10485760"))
    SQLITE_DATABASE_PATH = (
        os.getenv("SQLITE_DATABASE_PATH", "").strip()
        or os.path.abspath(
            os.path.join(
                os.path.dirname(__file__),
                "..",
                "instance",
                "trusttrace.db",
            )
        )
    )
