"""
routers/analytics.py — Analytics endpoints.

These endpoints return aggregated data calculated directly in the database
using SQL GROUP BY and SUM queries — no loading all rows into Python memory.

Routes:
  GET /analytics/summary      →  Total income, expenses, balance
  GET /analytics/by-category  →  Spending broken down by category
  GET /analytics/monthly      →  Month-by-month income vs expenses
"""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_user, get_db
from app.models.user import User
from app.services.transaction_service import get_by_category, get_monthly, get_summary

router = APIRouter()


@router.get("/summary")
async def summary(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Return a financial summary for the current user.

    Response shape:
    {
        "total_income": 5000.0,
        "total_expenses": 2300.0,
        "net_balance": 2700.0,
        "transaction_count": 42,
        "income_count": 10,
        "expense_count": 32
    }
    """
    return await get_summary(db, current_user.id)


@router.get("/by-category")
async def by_category(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Return expense totals grouped by category, sorted by highest spend.

    Response shape:
    [
        {"category": "Food", "total": 850.0, "count": 12},
        {"category": "Transport", "total": 320.0, "count": 8},
        ...
    ]
    """
    return await get_by_category(db, current_user.id)


@router.get("/monthly")
async def monthly(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Return income vs expenses for each month the user has data.

    Response shape:
    [
        {"month": "2024-01", "income": 4000.0, "expenses": 1800.0},
        {"month": "2024-02", "income": 4500.0, "expenses": 2200.0},
        ...
    ]
    """
    return await get_monthly(db, current_user.id)
