from pydantic import PostgresDsn, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import Any, Optional


class Settings(BaseSettings):
    API_V1_STR: str = "/api/v1"
    PORT: int

    POSTGRES_SERVER: str = "localhost"
    POSTGRES_PORT: int
    POSTGRES_USER: str
    POSTGRES_PASSWORD: str
    POSTGRES_DB: str

    SQLALCHEMY_DATABASE_URI: Optional[str] = None

    @field_validator("SQLALCHEMY_DATABASE_URI", mode="before")
    @classmethod
    def assemble_db_connection(cls, v: Optional[str], info: Any) -> Any:
        if isinstance(v, str) and v:
            return v

        return str(
            PostgresDsn.build(
                scheme="postgresql+asyncpg",
                username=info.data.get("POSTGRES_USER"),
                password=info.data.get("POSTGRES_PASSWORD"),
                host=info.data.get("POSTGRES_SERVER"),
                port=info.data.get("POSTGRES_PORT"),
                path=f"{info.data.get('POSTGRES_DB') or ''}",
            )
        )

    # security
    REFRESH_TOKEN_SECRET: str
    ACCESS_TOKEN_SECRET: str
    ALGORITHM: str

    # frontend
    FRONTEND_ORIGINS: str

    # email functionality
    EMAIL_USER: str
    EMAIL_PASS: str
    OTP_EXPIRY_MINUTES: int = 5

    # ── CV Analysis Pipeline (Groq LLM) ───────────────────────────────────────
    # Obtain a free key at https://console.groq.com (no credit card required)
    GROQ_API_KEY: str | None = None
    GROQ_MODEL: str = "llama-3.3-70b-versatile"
    CV_MAX_SIZE_MB: int = 10

    model_config = SettingsConfigDict(
        env_file=".env", case_sensitive=True, extra="ignore"
    )


settings = Settings()  # type: ignore
