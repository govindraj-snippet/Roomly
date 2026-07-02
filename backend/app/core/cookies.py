"""
Cookie utilities for HttpOnly JWT storage.
"""
from datetime import timedelta
from fastapi import Response
from starlette.datastructures import Secret

from app.core.config import settings

# Cookie names
ACCESS_TOKEN_COOKIE = "roomly_access_token"
REFRESH_TOKEN_COOKIE = "roomly_refresh_token"

# Cookie settings
COOKIE_DOMAIN = None  # Use None for localhost, set domain for production
COOKIE_PATH = "/"
# For development, keep Secure=False. Set to True for production (HTTPS only)
COOKIE_SECURE = False
COOKIE_HTTPONLY = True  # HttpOnly for XSS protection
COOKIE_SAMESITE = "lax"  # CSRF protection


def set_auth_cookies(
    response: Response,
    access_token: str,
    refresh_token: str
) -> None:
    """
    Set HttpOnly cookies with JWT tokens.

    Args:
        response: FastAPI Response object
        access_token: JWT access token
        refresh_token: JWT refresh token
    """
    # Access token cookie (short-lived, 30 minutes)
    response.set_cookie(
        key=ACCESS_TOKEN_COOKIE,
        value=access_token,
        max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        expires=timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES),
        path=COOKIE_PATH,
        domain=COOKIE_DOMAIN,
        secure=COOKIE_SECURE,
        httponly=COOKIE_HTTPONLY,
        samesite=COOKIE_SAMESITE,
    )

    # Refresh token cookie (long-lived, 7 days)
    response.set_cookie(
        key=REFRESH_TOKEN_COOKIE,
        value=refresh_token,
        max_age=settings.REFRESH_TOKEN_EXPIRE_DAYS * 86400,
        expires=timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS),
        path=COOKIE_PATH,
        domain=COOKIE_DOMAIN,
        secure=COOKIE_SECURE,
        httponly=COOKIE_HTTPONLY,
        samesite=COOKIE_SAMESITE,
    )


def clear_auth_cookies(response: Response) -> None:
    """
    Clear auth cookies by setting expired cookies.

    Args:
        response: FastAPI Response object
    """
    response.delete_cookie(
        key=ACCESS_TOKEN_COOKIE,
        path=COOKIE_PATH,
        domain=COOKIE_DOMAIN,
    )
    response.delete_cookie(
        key=REFRESH_TOKEN_COOKIE,
        path=COOKIE_PATH,
        domain=COOKIE_DOMAIN,
    )
