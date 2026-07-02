"""
File upload utilities for profile images and other files.
"""
import os
import uuid
from pathlib import Path
from typing import Optional
from fastapi import UploadFile, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.models.user import User
from app.core.config import settings


# Allowed file extensions for profile images
ALLOWED_IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".gif", ".webp"}
MAX_FILE_SIZE = 5 * 1024 * 1024  # 5 MB


def validate_image_file(file: UploadFile) -> None:
    """
    Validate uploaded image file.

    Args:
        file: Uploaded file

    Raises:
        HTTPException: If file validation fails
    """
    # Check file extension
    file_ext = Path(file.filename).suffix.lower()
    if file_ext not in ALLOWED_IMAGE_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid file type. Allowed types: {', '.join(ALLOWED_IMAGE_EXTENSIONS)}"
        )

    # Check file size
    if file.size and file.size > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File too large. Maximum size: {MAX_FILE_SIZE / 1024 / 1024} MB"
        )


async def save_upload_file(
    file: UploadFile,
    upload_dir: str = "uploads/profiles",
    max_size: int = MAX_FILE_SIZE
) -> str:
    """
    Save uploaded file to disk.

    Args:
        file: Uploaded file
        upload_dir: Directory to save files
        max_size: Maximum file size in bytes

    Returns:
        str: URL/path to saved file

    Raises:
        HTTPException: If file save fails
    """
    # Create upload directory if it doesn't exist
    upload_path = Path(upload_dir)
    upload_path.mkdir(parents=True, exist_ok=True)

    # Generate unique filename
    file_ext = Path(file.filename).suffix.lower()
    unique_filename = f"{uuid.uuid4()}{file_ext}"
    file_location = upload_path / unique_filename

    # Read and save file
    try:
        contents = await file.read()

        # Check file size
        if len(contents) > max_size:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"File too large. Maximum size: {max_size / 1024 / 1024} MB"
            )

        with open(file_location, "wb") as f:
            f.write(contents)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to save file: {str(e)}"
        )

    # Return file URL (relative path for serving)
    return f"/uploads/profiles/{unique_filename}"


async def delete_upload_file(file_url: str, upload_dir: str = "uploads/profiles") -> bool:
    """
    Delete uploaded file from disk.

    Args:
        file_url: URL/path of file to delete
        upload_dir: Directory where files are stored

    Returns:
        bool: True if deleted, False otherwise
    """
    try:
        # Extract filename from URL
        filename = file_url.split("/")[-1]
        file_path = Path(upload_dir) / filename

        if file_path.exists():
            file_path.unlink()
            return True
        return False
    except Exception:
        return False


async def update_user_profile_image(
    user_id: str,
    file_url: str,
    db: AsyncSession
) -> User:
    """
    Update user's profile image URL.

    Args:
        user_id: User ID
        file_url: URL of uploaded file
        db: Database session

    Returns:
        User: Updated user object
    """
    # Get current user
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    # Delete old profile image if exists
    if user.profile_image_url:
        await delete_upload_file(user.profile_image_url)

    # Update profile image URL
    user.profile_image_url = file_url
    await db.commit()
    await db.refresh(user)

    return user
