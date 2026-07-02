"""
Authentication API endpoints.
"""
from datetime import timedelta, datetime
from typing import Any
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Response, Cookie, status, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Optional
from pydantic import BaseModel, EmailStr

from app.core.config import settings
from app.core.cookies import set_auth_cookies, clear_auth_cookies
from app.core.security import (
    create_access_token,
    create_refresh_token,
    verify_password,
    get_password_hash,
    verify_token,
)
from app.core.email import (
    generate_verification_token,
    generate_verification_link,
    send_verification_email,
)
from app.db.session import get_db
from app.models.user import User
from app.schemas.user import UserCreate, UserLogin, Token, UserResponse
from app.api.deps import get_current_user

router = APIRouter(prefix="/auth", tags=["authentication"])


# Request/Response models for email verification
class EmailVerificationRequest(BaseModel):
    """Request model for sending verification email."""
    email: EmailStr


class EmailVerifyRequest(BaseModel):
    """Request model for verifying email."""
    token: str
    email: EmailStr


@router.post("/register", status_code=status.HTTP_201_CREATED)
async def register(
    user_data: UserCreate,
    response: Response,
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    Register a new user.

    - **email**: User's email address (must be unique)
    - **password**: User's password (min 8 characters)
    - **name**: User's full name
    - **phone**: Optional phone number
    - **bio**: Optional short biography
    - **profile_image_url**: Optional profile image URL
    """
    # Check if user with email already exists
    result = await db.execute(
        select(User).where(User.email == user_data.email)
    )
    existing_user = result.scalar_one_or_none()

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )

    # Check if phone number is already taken (if provided)
    if user_data.phone:
        result = await db.execute(
            select(User).where(User.phone == user_data.phone)
        )
        existing_phone = result.scalar_one_or_none()
        if existing_phone:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Phone number already registered"
            )

    # Create new user
    user = User(
        email=user_data.email,
        password_hash=get_password_hash(user_data.password),
        name=user_data.name,
        phone=user_data.phone,
        bio=user_data.bio,
        profile_image_url=user_data.profile_image_url,
        is_verified=False,  # Requires email verification
        is_active=True,
    )

    db.add(user)
    await db.commit()
    await db.refresh(user)

    # Create tokens
    access_token = create_access_token(subject=user.id)
    refresh_token = create_refresh_token(subject=user.id)

    # Set HttpOnly cookies
    set_auth_cookies(response, access_token, refresh_token)

    return {
        "message": "Registration successful",
        "user": UserResponse.model_validate(user),
        "tokens": {
            "access_token": access_token,
            "refresh_token": refresh_token,
            "token_type": "bearer"
        }
    }


@router.post("/login")
async def login(
    user_data: UserLogin,
    response: Response,
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    Login with email and password.

    Returns access and refresh tokens.
    """
    # Find user by email
    result = await db.execute(
        select(User).where(User.email == user_data.email)
    )
    user = result.scalar_one_or_none()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Verify password
    if not verify_password(user_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Check if user is active
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is disabled"
        )

    # Create tokens
    access_token = create_access_token(subject=user.id)
    refresh_token = create_refresh_token(subject=user.id)

    # Set HttpOnly cookies
    set_auth_cookies(response, access_token, refresh_token)

    return {
        "message": "Login successful",
        "user": UserResponse.model_validate(user),
        "tokens": {
            "access_token": access_token,
            "refresh_token": refresh_token,
            "token_type": "bearer"
        }
    }


@router.post("/logout")
async def logout(response: Response) -> Any:
    """
    Logout user by clearing cookies.
    """
    clear_auth_cookies(response)
    return {"message": "Logout successful"}


@router.post("/refresh")
async def refresh_token(
    response: Response,
    refresh_token: Optional[str] = Cookie(None),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    Refresh access token using refresh token from cookie.
    """
    if refresh_token is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token not found"
        )

    user_id = verify_token(refresh_token)
    if user_id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token",
        )

    # Verify user exists and is active (user_id is string in our model)
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()

    if not user or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token",
        )

    # Create new tokens
    access_token = create_access_token(subject=user.id)
    new_refresh_token = create_refresh_token(subject=user.id)

    # Set HttpOnly cookies
    set_auth_cookies(response, access_token, new_refresh_token)

    return {
        "message": "Token refresh successful",
        "tokens": {
            "access_token": access_token,
            "refresh_token": new_refresh_token,
            "token_type": "bearer"
        }
    }


@router.get("/me", response_model=UserResponse)
async def get_current_user_info(
    current_user: User = Depends(get_current_user),
) -> Any:
    """
    Get current authenticated user information.
    """
    return current_user


@router.post("/google")
async def google_oauth(
    token: str,
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    Authenticate/Sign up with Google OAuth.

    - **token**: Google OAuth token from frontend

    This endpoint validates the Google token and creates/returns a user.
    For MVP, we'll validate token structure but accept valid-looking tokens.
    In production, use Google's OAuth verification API.
    """
    # TODO: Implement actual Google token verification
    # For MVP, this is a placeholder that creates/returns user
    # You would normally:
    # 1. Verify token with Google
    # 2. Extract user info (email, name, picture)
    # 3. Check if user exists
    # 4. Create user if not exists
    # 5. Return tokens

    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="Google OAuth not yet implemented"
    )


@router.post("/send-verification")
async def send_verification_email_endpoint(
    data: EmailVerificationRequest,
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    Send email verification link.

    - **email**: Email address to send verification link to

    This endpoint generates a verification token and sends an email
    with the verification link.
    """
    # Find user by email
    result = await db.execute(
        select(User).where(User.email == data.email)
    )
    user = result.scalar_one_or_none()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    if user.is_verified:
        return {
            "message": "Email already verified",
            "verified": True
        }

    # Generate verification token
    token = generate_verification_token()

    # Store token and expiration (24 hours from now)
    from datetime import timedelta
    user.verification_token = token
    user.verification_token_expires = datetime.utcnow() + timedelta(hours=24)

    await db.commit()

    # Generate verification link
    verification_link = generate_verification_link(user.email, token)

    # Send email
    await send_verification_email(user.email, user.name, verification_link)

    return {
        "message": "Verification email sent",
        "email": user.email
    }


@router.post("/verify-email")
async def verify_email_endpoint(
    data: EmailVerifyRequest,
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    Verify email with token.

    - **token**: Verification token from email
    - **email**: Email address to verify

    This endpoint verifies the email using the token sent in the email.
    """
    # Find user by email
    result = await db.execute(
        select(User).where(User.email == data.email)
    )
    user = result.scalar_one_or_none()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    # Check if already verified
    if user.is_verified:
        return {
            "message": "Email already verified",
            "verified": True
        }

    # Check if token matches
    if user.verification_token != data.token:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid verification token"
        )

    # Check if token expired
    if user.verification_token_expires and user.verification_token_expires < datetime.utcnow():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Verification token expired. Please request a new one."
        )

    # Verify email
    user.is_verified = True
    user.verified_at = datetime.utcnow()
    user.verification_token = None
    user.verification_token_expires = None

    await db.commit()

    return {
        "message": "Email verified successfully",
        "verified": True
    }
