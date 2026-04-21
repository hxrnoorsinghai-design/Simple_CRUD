"""
database.py — Database engine and session factory.

SQLAlchemy (async) is used for all database access.
- `engine` is the connection pool to PostgreSQL.
- `AsyncSessionLocal` is a factory that creates new DB sessions per request.
- `Base` is the parent class all models inherit from.
"""

from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import DeclarativeBase

from app.core.config import settings

# ── Engine ─────────────────────────────────────────────────────────────────────
# echo=True logs all SQL to stdout — great for learning, disable in production.
engine = create_async_engine(settings.DATABASE_URL, echo=True)

# ── Session factory ────────────────────────────────────────────────────────────
# expire_on_commit=False keeps objects accessible after a commit (important in async).
AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
)


# ── Base class ─────────────────────────────────────────────────────────────────
# All SQLAlchemy models will inherit from this Base.
class Base(DeclarativeBase):
    pass
