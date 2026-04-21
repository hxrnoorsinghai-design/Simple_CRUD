"""
models/transaction.py — SQLAlchemy Transaction model.

Maps to the `transactions` table. Each transaction belongs to a user
(via user_id foreign key) and captures a financial event.
"""

import uuid
from datetime import date, datetime, timezone
from decimal import Decimal
from typing import TYPE_CHECKING

from sqlalchemy import CheckConstraint, Date, DateTime, ForeignKey, Numeric, String, Text, Uuid

from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

if TYPE_CHECKING:
    from app.models.user import User


class Transaction(Base):
    __tablename__ = "transactions"

    # Database-level constraints enforce data integrity even if the app has a bug
    __table_args__ = (
        CheckConstraint("type IN ('income', 'expense')", name="check_transaction_type"),
        CheckConstraint("amount > 0", name="check_positive_amount"),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4
    )

    # Foreign key — links this transaction to its owner
    user_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,  # Index speeds up queries filtering by user_id
    )

    # 'income' or 'expense' — enforced at DB level too
    type: Mapped[str] = mapped_column(String(10), nullable=False)

    # Numeric(12, 2) stores up to 999,999,999,999.99 — no floating point errors
    amount: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)

    # e.g. "Food", "Salary", "Transport"
    category: Mapped[str] = mapped_column(String(100), nullable=False, index=True)

    # Optional free-text note
    description: Mapped[str | None] = mapped_column(Text, nullable=True)

    # The actual date of the transaction (not when it was recorded)
    date: Mapped[date] = mapped_column(Date, nullable=False, index=True)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )

    # Back-reference to the User model
    user: Mapped["User"] = relationship("User", back_populates="transactions")

    def __repr__(self) -> str:
        return f"<Transaction id={self.id} type={self.type} amount={self.amount}>"
