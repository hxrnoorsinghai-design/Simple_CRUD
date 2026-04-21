"""
main.py — FastAPI application entry point.

This is where the app is created, middleware is configured,
and all routers are registered. Think of this as the "hub" of the backend.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import auth, transactions, analytics

# ── App instance ───────────────────────────────────────────────────────────────
app = FastAPI(
    title="Expense Intelligence API",
    description="A clean, beginner-friendly expense tracking API with analytics.",
    version="1.0.0",
)

# ── CORS (Cross-Origin Resource Sharing) ──────────────────────────────────────
# This allows the React frontend (running on port 5173) to talk to this backend.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Frontend dev server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ────────────────────────────────────────────────────────────────────
# Each router handles a specific feature area (auth, transactions, analytics).
app.include_router(auth.router, prefix="/auth", tags=["Authentication"])
app.include_router(transactions.router, prefix="/transactions", tags=["Transactions"])
app.include_router(analytics.router, prefix="/analytics", tags=["Analytics"])


# ── Health check ───────────────────────────────────────────────────────────────
@app.get("/", tags=["Health"])
async def root():
    """Simple health check endpoint."""
    return {"status": "ok", "message": "Expense Intelligence API is running."}
