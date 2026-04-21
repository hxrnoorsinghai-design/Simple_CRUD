"""
schemas/user.py — Pydantic schemas for user-related data.

Schemas define what data we accept (input) and what we return (output).
They are separate from the database models on purpose — this lets us
control exactly what data is exposed to the API consumer.
"""

from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, EmailStr, field_validator


# ── Input schemas (what the client sends) ─────────────────────────────────────

class UserCreate(BaseModel):
    """Data required to create a new account."""
    username: str
    email: EmailStr          # pydantic validates email format automatically
    password: str

    @field_validator("username")
    @classmethod
    def username_min_length(cls, v: str) -> str:
        if len(v.strip()) < 3:
            raise ValueError("Username must be at least 3 characters")
        return v.strip()

    @field_validator("password")
    @classmethod
    def password_min_length(cls, v: str) -> str:
        if len(v) < 6:
            raise ValueError("Password must be at least 6 characters")
        return v


class UserLogin(BaseModel):
    """Data required to log in."""
    email: EmailStr
    password: str


# ── Output schemas (what we return to the client) ─────────────────────────────

class UserOut(BaseModel):
    """Safe user representation — never includes the password hash."""
    id: UUID
    username: str
    email: str
    created_at: datetime

    # from_attributes=True lets Pydantic read data from SQLAlchemy model objects
    model_config = {"from_attributes": True}


# ── Auth response ─────────────────────────────────────────────────────────────

class Token(BaseModel):
    """Returned after a successful login or register."""
    access_token: str
    token_type: str = "bearer"
    user: UserOut
