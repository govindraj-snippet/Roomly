"""
User schemas for request/response validation.
"""
from datetime import datetime, date
from typing import Optional
from pydantic import BaseModel, EmailStr, Field, ConfigDict, computed_field


class UserBase(BaseModel):
    """Base user schema with common fields."""
    email: EmailStr
    name: str = Field(..., min_length=1, max_length=100)
    phone: Optional[str] = Field(None, max_length=20)
    bio: Optional[str] = Field(None, max_length=500)
    profile_image_url: Optional[str] = Field(None, max_length=500)


class UserCreate(UserBase):
    """Schema for user registration."""
    password: str = Field(..., min_length=8, max_length=100)
    date_of_birth: Optional[date] = Field(None, description="Used for age-based compatibility scoring")


class UserUpdate(BaseModel):
    """Schema for updating user profile."""
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    phone: Optional[str] = Field(None, max_length=20)
    bio: Optional[str] = Field(None, max_length=500)
    profile_image_url: Optional[str] = Field(None, max_length=500)
    date_of_birth: Optional[date] = Field(None, description="Used for age-based compatibility scoring")


class UserInDB(UserBase):
    """Schema for user data in database (includes internal fields)."""
    id: str
    is_verified: bool
    is_active: bool
    date_of_birth: Optional[date] = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

    @computed_field  # type: ignore[misc]
    @property
    def age(self) -> Optional[int]:
        """Age in years derived from date_of_birth."""
        if self.date_of_birth is None:
            return None
        today = date.today()
        years = today.year - self.date_of_birth.year
        had_birthday = (today.month, today.day) >= (self.date_of_birth.month, self.date_of_birth.day)
        if not had_birthday:
            years -= 1
        return years


class UserResponse(UserInDB):
    """Schema for user response (excludes sensitive data)."""
    pass


class UserLogin(BaseModel):
    """Schema for user login."""
    email: EmailStr
    password: str


class Token(BaseModel):
    """Schema for JWT token response."""
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class TokenPayload(BaseModel):
    """Schema for token payload."""
    sub: str  # user_id
    exp: Optional[int] = None
    type: Optional[str] = None