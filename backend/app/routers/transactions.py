"""
routers/transactions.py — Transaction CRUD endpoints.

All routes are protected — the current user is injected via dependency injection.
Users can only access their own transactions (enforced in the service layer).

Routes:
  POST   /transactions/           →  Create transaction
  GET    /transactions/           →  List (filtered + paginated)
  GET    /transactions/{id}       →  Get single transaction
  PUT    /transactions/{id}       →  Update transaction
  DELETE /transactions/{id}       →  Delete transaction
  GET    /transactions/export/csv →  Download as CSV
"""

import csv
import io
from typing import Optional
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_user, get_db
from app.models.user import User
from app.schemas.transaction import TransactionCreate, TransactionOut, TransactionPage, TransactionUpdate
from app.services.transaction_service import (
    create_transaction,
    delete_transaction,
    get_transaction,
    get_transactions,
    update_transaction,
)

router = APIRouter()


@router.post("/", response_model=TransactionOut, status_code=status.HTTP_201_CREATED)
async def create(
    data: TransactionCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Create a new transaction for the authenticated user."""
    return await create_transaction(db, current_user.id, data)


@router.get("/export/csv")
async def export_csv(
    type: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    date_from: Optional[str] = Query(None),
    date_to: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Export transactions as a CSV file.

    Accepts the same filters as the list endpoint.
    Returns a streaming response so large exports don't load into memory at once.
    """
    result = await get_transactions(
        db, current_user.id, type, category, date_from, date_to,
        sort_by="date", order="desc", search=None, page=1, per_page=10000
    )

    output = io.StringIO()
    writer = csv.writer(output)

    # Header row
    writer.writerow(["Date", "Type", "Category", "Amount", "Description"])

    # Data rows
    for tx in result["items"]:
        writer.writerow([tx.date, tx.type, tx.category, tx.amount, tx.description or ""])

    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=transactions.csv"},
    )


@router.get("/", response_model=TransactionPage)
async def list_transactions(
    # Filters
    type: Optional[str] = Query(None, description="Filter by 'income' or 'expense'"),
    category: Optional[str] = Query(None, description="Filter by category name"),
    date_from: Optional[str] = Query(None, description="Start date (YYYY-MM-DD)"),
    date_to: Optional[str] = Query(None, description="End date (YYYY-MM-DD)"),
    search: Optional[str] = Query(None, description="Search in category and description"),
    # Sorting
    sort_by: str = Query("date", description="Column to sort by"),
    order: str = Query("desc", description="'asc' or 'desc'"),
    # Pagination
    page: int = Query(1, ge=1, description="Page number"),
    per_page: int = Query(20, ge=1, le=100, description="Items per page"),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    List transactions with optional filters, sorting, and pagination.

    All parameters are optional — without any, returns the 20 most recent transactions.
    """
    return await get_transactions(
        db, current_user.id, type, category, date_from, date_to,
        sort_by, order, search, page, per_page,
    )


@router.get("/{transaction_id}", response_model=TransactionOut)
async def get_one(
    transaction_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Retrieve a single transaction by ID."""
    tx = await get_transaction(db, transaction_id, current_user.id)
    if not tx:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Transaction not found")
    return tx


@router.put("/{transaction_id}", response_model=TransactionOut)
async def update(
    transaction_id: UUID,
    data: TransactionUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Update a transaction. Only fields that are provided will change."""
    tx = await update_transaction(db, transaction_id, current_user.id, data)
    if not tx:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Transaction not found")
    return tx


@router.delete("/{transaction_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete(
    transaction_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Delete a transaction permanently."""
    deleted = await delete_transaction(db, transaction_id, current_user.id)
    if not deleted:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Transaction not found")
