"""
models/user.py — SQLAlchemy User model.

This class maps directly to the `users` table in PostgreSQL.
Each field corresponds to a column. SQLAlchemy handles the SQL for us.
"""

import uuid
from datetime import datetime, timezone
from typing import TYPE_CHECKING

from sqlalchemy import DateTime, String, Uuid

from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

# TYPE_CHECKING avoids a circular import — only used for type hints
if TYPE_CHECKING:
    from app.models.transaction import Transaction


class User(Base):
    __tablename__ = "users"

    # UUID primary key — safer than integer IDs (can't be guessed)
    id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4
    )

    username: Mapped[str] = mapped_column(String(50), unique=True, nullable=False)
    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False)
    hashed_password: Mapped[str] = mapped_column(String(255), nullable=False)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )

    # One user → many transactions. cascade="all, delete" removes transactions
    # if the user is deleted.
    transactions: Mapped[list["Transaction"]] = relationship(
        "Transaction", back_populates="user", cascade="all, delete-orphan"
    )

    def __repr__(self) -> str:
        return f"<User id={self.id} email={self.email}>"
