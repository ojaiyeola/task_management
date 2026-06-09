from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    jwt_secret: str = Field(default="dev-secret-change-me", min_length=1)
    jwt_algorithm: str = "HS256"
    jwt_expire_hours: int = Field(default=2, ge=1)
    demo_email: str = "user@example.com"
    demo_password: str = Field(default="password123", min_length=1)
    cors_origins: list[str] = ["http://localhost:3000"]


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
