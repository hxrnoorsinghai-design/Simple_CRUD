"""
core/config.py — Application settings loaded from environment variables.

pydantic-settings reads values from a .env file automatically.
This means no secrets are ever hardcoded — a key production practice.
"""

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # PostgreSQL connection string (async driver via asyncpg)
    DATABASE_URL: str

    # Secret key used to sign JWT tokens — keep this long and random in production
    SECRET_KEY: str

    # How long a JWT token is valid (in minutes)
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60

    # JWT signing algorithm
    ALGORITHM: str = "HS256"

    # Tell pydantic-settings to load from the .env file in the backend root
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")


# Instantiated once — import `settings` wherever you need config values
settings = Settings()
