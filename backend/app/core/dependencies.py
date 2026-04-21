"""
core/dependencies.py — FastAPI dependency injection functions.

Dependencies are reusable "building blocks" that FastAPI injects into route
handlers automatically. The two key ones here are:

- `get_db`: provides a database session for each request, then closes it.
- `get_current_user`: validates the JWT and returns the logged-in user.
"""

from uuid import UUID

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import decode_token
from app.database import AsyncSessionLocal

# HTTPBearer reads the "Authorization: Bearer <token>" header automatically
bearer_scheme = HTTPBearer()


async def get_db():
    """
    Yield a database session for the duration of a request.
    Uses an async context manager so the session is always closed properly.
    """
    async with AsyncSessionLocal() as session:
        yield session


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    db: AsyncSession = Depends(get_db),
):
    """
    Validate JWT and return the authenticated user model.

    Used as a dependency on any protected route:
        current_user: User = Depends(get_current_user)
    """
    # Inline import avoids circular dependency (services → models → dependencies)
    from app.services.user_service import get_user_by_id

    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )

    # Decode the token to get the user ID
    user_id_str = decode_token(credentials.credentials)
    if not user_id_str:
        raise credentials_exception

    # Fetch the user from the database
    user = await get_user_by_id(db, user_id_str)
    if not user:
        raise credentials_exception

    return user
