import os
from pathlib import Path
from pydantic import BaseModel


BASE_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseModel):
    app_name: str = os.getenv("GF_APP_NAME", "Gujarat Forms Assistant API")
    database_url: str = os.getenv(
        "GF_DATABASE_URL",
        f"sqlite:///{(BASE_DIR / 'gujarat_forms.db').as_posix()}",
    )
    upload_dir: str = os.getenv("GF_UPLOAD_DIR", str(BASE_DIR / "uploads"))
    admin_api_key: str = os.getenv("GF_ADMIN_API_KEY", "dev-admin-key-change-me")
    auth_secret_key: str = os.getenv("GF_AUTH_SECRET_KEY", "dev-auth-secret-change-in-production")
    require_registration_otp: bool = os.getenv("GF_REQUIRE_REGISTRATION_OTP", "false").lower() == "true"


settings = Settings()
Path(settings.upload_dir).mkdir(parents=True, exist_ok=True)
