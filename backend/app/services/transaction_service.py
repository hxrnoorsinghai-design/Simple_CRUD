"""
services/transaction_service.py — Business logic for transactions and analytics.

This is the most important service file. It handles:
- CRUD operations on transactions
- Filtering, sorting, and pagination
- Analytics aggregations (summary, by-category, monthly)

All database queries use SQLAlchemy's async API.
"""

import math
from datetime import date as date_type
from decimal import Decimal
from typing import Optional
from uuid import UUID

from sqlalchemy import asc, desc, func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.transaction import Transaction
from app.schemas.transaction import TransactionCreate, TransactionUpdate


# ── CRUD Operations ────────────────────────────────────────────────────────────

async def create_transaction(
    db: AsyncSession, user_id: UUID, data: TransactionCreate
) -> Transaction:
    """Create and save a new transaction for the given user."""
    tx = Transaction(
        user_id=user_id,
        type=data.type,
        amount=data.amount,
        category=data.category,
        description=data.description,
        date=data.date,
    )
    db.add(tx)
    await db.commit()
    await db.refresh(tx)
    return tx


async def get_transactions(
    db: AsyncSession,
    user_id: UUID,
    type: Optional[str] = None,
    category: Optional[str] = None,
    date_from: Optional[str] = None,
    date_to: Optional[str] = None,
    sort_by: str = "date",
    order: str = "desc",
    search: Optional[str] = None,
    page: int = 1,
    per_page: int = 20,
) -> dict:
    """
    Return a paginated, filtered, sorted list of transactions.

    Filters are optional — only applied when provided.
    Pagination uses OFFSET/LIMIT, the standard SQL approach.
    """
    # Start with all transactions belonging to this user
    query = select(Transaction).where(Transaction.user_id == user_id)

    # ── Apply filters ──────────────────────────────────────────────────────────
    if type and type in ("income", "expense"):
        query = query.where(Transaction.type == type)

    if category:
        query = query.where(Transaction.category == category)

    if date_from:
        query = query.where(Transaction.date >= date_type.fromisoformat(date_from))

    if date_to:
        query = query.where(Transaction.date <= date_type.fromisoformat(date_to))

    if search:
        # Case-insensitive search across category and description
        query = query.where(
            or_(
                Transaction.category.ilike(f"%{search}%"),
                Transaction.description.ilike(f"%{search}%"),
            )
        )

    # ── Count total matching records (before pagination) ───────────────────────
    count_result = await db.execute(
        select(func.count()).select_from(query.subquery())
    )
    total = count_result.scalar() or 0

    # ── Apply sorting ──────────────────────────────────────────────────────────
    # Map sort_by string to actual column; fall back to date if invalid
    sortable_columns = {
        "date": Transaction.date,
        "amount": Transaction.amount,
        "created_at": Transaction.created_at,
        "category": Transaction.category,
    }
    sort_col = sortable_columns.get(sort_by, Transaction.date)
    query = query.order_by(asc(sort_col) if order == "asc" else desc(sort_col))

    # ── Apply pagination ───────────────────────────────────────────────────────
    offset = (page - 1) * per_page
    query = query.offset(offset).limit(per_page)

    result = await db.execute(query)
    items = list(result.scalars().all())

    return {
        "items": items,
        "total": total,
        "page": page,
        "per_page": per_page,
        "total_pages": math.ceil(total / per_page) if total > 0 else 0,
    }


async def get_transaction(
    db: AsyncSession, tx_id: UUID, user_id: UUID
) -> Transaction | None:
    """Fetch a single transaction — only if it belongs to the requesting user."""
    result = await db.execute(
        select(Transaction).where(
            Transaction.id == tx_id, Transaction.user_id == user_id
        )
    )
    return result.scalar_one_or_none()


async def update_transaction(
    db: AsyncSession, tx_id: UUID, user_id: UUID, data: TransactionUpdate
) -> Transaction | None:
    """
    Update only the provided fields of a transaction.

    exclude_unset=True means we only update fields the client actually sent,
    leaving others unchanged. This is the correct way to handle PATCH-style updates.
    """
    tx = await get_transaction(db, tx_id, user_id)
    if not tx:
        return None

    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(tx, field, value)

    await db.commit()
    await db.refresh(tx)
    return tx


async def delete_transaction(
    db: AsyncSession, tx_id: UUID, user_id: UUID
) -> bool:
    """Delete a transaction. Returns True if it existed, False otherwise."""
    tx = await get_transaction(db, tx_id, user_id)
    if not tx:
        return False

    await db.delete(tx)
    await db.commit()
    return True


# ── Analytics ──────────────────────────────────────────────────────────────────
# These use SQL aggregations (SUM, COUNT, GROUP BY) — much more efficient
# than loading all rows into Python and calculating there.

async def get_summary(db: AsyncSession, user_id: UUID) -> dict:
    """
    Return overall financial summary:
    - Total income
    - Total expenses
    - Net balance (income - expenses)
    - Transaction counts
    """
    result = await db.execute(
        select(
            Transaction.type,
            func.sum(Transaction.amount).label("total"),
            func.count(Transaction.id).label("count"),
        )
        .where(Transaction.user_id == user_id)
        .group_by(Transaction.type)
    )
    rows = result.all()

    income = Decimal("0")
    expenses = Decimal("0")
    income_count = 0
    expense_count = 0

    for row in rows:
        if row.type == "income":
            income = row.total or Decimal("0")
            income_count = row.count
        elif row.type == "expense":
            expenses = row.total or Decimal("0")
            expense_count = row.count

    return {
        "total_income": float(income),
        "total_expenses": float(expenses),
        "net_balance": float(income - expenses),
        "transaction_count": income_count + expense_count,
        "income_count": income_count,
        "expense_count": expense_count,
    }


async def get_by_category(db: AsyncSession, user_id: UUID) -> list[dict]:
    """
    Return expense totals grouped by category, sorted by total descending.
    This feeds the category pie/bar chart on the analytics page.
    """
    result = await db.execute(
        select(
            Transaction.category,
            func.sum(Transaction.amount).label("total"),
            func.count(Transaction.id).label("count"),
        )
        .where(Transaction.user_id == user_id, Transaction.type == "expense")
        .group_by(Transaction.category)
        .order_by(desc("total"))
    )
    return [
        {
            "category": row.category,
            "total": float(row.total),
            "count": row.count,
        }
        for row in result.all()
    ]


async def get_monthly(db: AsyncSession, user_id: UUID) -> list[dict]:
    """
    Return monthly income vs expenses.

    Groups transactions by year+month, then pivots the type column into
    separate income/expenses columns — ideal for a grouped bar chart.
    """
    result = await db.execute(
        select(
            func.extract("year", Transaction.date).label("year"),
            func.extract("month", Transaction.date).label("month"),
            Transaction.type,
            func.sum(Transaction.amount).label("total"),
        )
        .where(Transaction.user_id == user_id)
        .group_by("year", "month", Transaction.type)
        .order_by("year", "month")
    )

    # Merge rows into {month_key: {income: X, expenses: Y}} dict
    monthly: dict[str, dict] = {}
    for row in result.all():
        key = f"{int(row.year)}-{int(row.month):02d}"
        if key not in monthly:
            monthly[key] = {"month": key, "income": 0.0, "expenses": 0.0}
        if row.type == "income":
            monthly[key]["income"] = float(row.total)
        elif row.type == "expense":
            monthly[key]["expenses"] = float(row.total)

    return list(monthly.values())
