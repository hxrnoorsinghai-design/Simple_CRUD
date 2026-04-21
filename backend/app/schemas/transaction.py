"""
schemas/transaction.py — Pydantic schemas for transaction data.

Covers:
- Creating a transaction (TransactionCreate)
- Partially updating a transaction (TransactionUpdate)
- Returning a transaction to the client (TransactionOut)
- Paginated list response (TransactionPage)
"""

from datetime import date, datetime
from decimal import Decimal
from typing import Literal, Optional
from uuid import UUID

from pydantic import BaseModel, field_validator


# ── Input schemas ─────────────────────────────────────────────────────────────

class TransactionCreate(BaseModel):
    """Fields required to create a new transaction."""

    # Literal enforces the value must be exactly "income" or "expense"
    type: Literal["income", "expense"]
    amount: Decimal
    category: str
    description: Optional[str] = None
    date: date

    @field_validator("amount")
    @classmethod
    def amount_must_be_positive(cls, v: Decimal) -> Decimal:
        if v <= 0:
            raise ValueError("Amount must be a positive number")
        return v

    @field_validator("category")
    @classmethod
    def category_not_empty(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("Category cannot be empty")
        return v.strip()


class TransactionUpdate(BaseModel):
    """All fields are optional — only provided fields will be updated."""

    type: Optional[Literal["income", "expense"]] = None
    amount: Optional[Decimal] = None
    category: Optional[str] = None
    description: Optional[str] = None
    date: Optional[date] = None

    @field_validator("amount")
    @classmethod
    def amount_must_be_positive(cls, v: Optional[Decimal]) -> Optional[Decimal]:
        if v is not None and v <= 0:
            raise ValueError("Amount must be a positive number")
        return v


# ── Output schema ─────────────────────────────────────────────────────────────

class TransactionOut(BaseModel):
    """What the API returns for a single transaction."""

    id: UUID
    user_id: UUID
    type: str
    amount: Decimal
    category: str
    description: Optional[str]
    date: date
    created_at: datetime

    model_config = {"from_attributes": True}


# ── Paginated list schema ─────────────────────────────────────────────────────

class TransactionPage(BaseModel):
    """Paginated list of transactions with metadata."""

    items: list[TransactionOut]
    total: int           # Total matching records (across all pages)
    page: int            # Current page number
    per_page: int        # Items per page
    total_pages: int     # Total number of pages
