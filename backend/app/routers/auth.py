"""
routers/auth.py — Authentication endpoints.

Routes:
  POST /auth/register  →  Create account, return JWT
  POST /auth/login     →  Verify credentials, return JWT
  GET  /auth/me        →  Return current user (protected)
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_user, get_db
from app.core.security import create_access_token, verify_password
from app.models.user import User
from app.schemas.user import Token, UserCreate, UserLogin, UserOut
from app.services.user_service import create_user, get_user_by_email

router = APIRouter()


@router.post("/register", response_model=Token, status_code=status.HTTP_201_CREATED)
async def register(data: UserCreate, db: AsyncSession = Depends(get_db)):
    """
    Register a new user.

    1. Check if email is already taken
    2. Hash the password and save the user
    3. Return a JWT so the user is immediately logged in
    """
    existing = await get_user_by_email(db, data.email)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email already exists",
        )

    user = await create_user(db, data)
    token = create_access_token({"sub": str(user.id)})

    return Token(access_token=token, user=UserOut.model_validate(user))


@router.post("/login", response_model=Token)
async def login(data: UserLogin, db: AsyncSession = Depends(get_db)):
    """
    Log in with email + password.

    Returns a JWT token if credentials are valid.
    We use a vague error message ("Invalid credentials") intentionally —
    this prevents attackers from knowing which part was wrong.
    """
    user = await get_user_by_email(db, data.email)

    if not user or not verify_password(data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    token = create_access_token({"sub": str(user.id)})
    return Token(access_token=token, user=UserOut.model_validate(user))


@router.get("/me", response_model=UserOut)
async def get_me(current_user: User = Depends(get_current_user)):
    """
    Return the currently authenticated user's profile.

    The `get_current_user` dependency handles all the JWT validation.
    This route just returns whatever user was found.
    """
    return current_user
