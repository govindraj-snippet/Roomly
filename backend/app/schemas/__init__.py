"""
Schemas exports.
"""
from app.schemas.user import (
    UserBase,
    UserCreate,
    UserUpdate,
    UserInDB,
    UserResponse,
    UserLogin,
    Token,
    TokenPayload,
)
from app.schemas.common import (
    ResponseModel,
    ErrorResponse,
    PaginationParams,
    PaginatedResponse,
)
from app.schemas.preference import (
    PreferenceBase,
    PreferenceCreate,
    PreferenceUpdate,
    PreferenceResponse,
)

__all__ = [
    "UserBase",
    "UserCreate",
    "UserUpdate",
    "UserInDB",
    "UserResponse",
    "UserLogin",
    "Token",
    "TokenPayload",
    "ResponseModel",
    "ErrorResponse",
    "PaginationParams",
    "PaginatedResponse",
    "PreferenceBase",
    "PreferenceCreate",
    "PreferenceUpdate",
    "PreferenceResponse",
]
