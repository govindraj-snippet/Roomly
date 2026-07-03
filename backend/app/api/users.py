"""
User profile API endpoints.
"""
from typing import Any
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import BaseModel

from app.db.session import get_db
from app.models.user import User
from app.api.deps import get_current_user
from app.schemas.user import UserResponse, UserUpdate
from app.core.uploads import validate_image_file, save_upload_file, update_user_profile_image

router = APIRouter(prefix="/users", tags=["users"])


class AvatarUploadResponse(BaseModel):
    """Response schema for avatar upload."""
    profile_image_url: str
    message: str


@router.get("/me", response_model=UserResponse)
async def get_my_profile(
    current_user: User = Depends(get_current_user),
) -> Any:
    """
    Get current user's profile.
    """
    return current_user


@router.put("/me", response_model=UserResponse)
async def update_my_profile(
    profile_update: UserUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    Update current user's profile.

    - **name**: Full name
    - **phone**: Phone number
    - **bio**: Short biography
    - **profile_image_url**: URL to profile image
    """
    # Update only provided fields
    update_data = profile_update.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(current_user, field, value)

    await db.commit()
    await db.refresh(current_user)

    return current_user


@router.post("/avatar", response_model=AvatarUploadResponse)
async def upload_avatar(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    Upload profile avatar image.

    - **file**: Image file (jpg, jpeg, png, gif, webp)
    - Maximum file size: 5 MB

    Returns the URL of the uploaded image.
    """
    # Validate file
    validate_image_file(file)

    # Save file
    file_url = await save_upload_file(file)

    # Update user's profile image
    updated_user = await update_user_profile_image(current_user.id, file_url, db)

    return {
        "profile_image_url": updated_user.profile_image_url,
        "message": "Avatar uploaded successfully"
    }
