"""
Preferences API endpoints.
"""
from typing import Any
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.models.preference import Preference
from app.models.user import User
from app.api.deps import get_current_user
from app.schemas.preference import PreferenceCreate, PreferenceUpdate, PreferenceResponse

router = APIRouter(prefix="/preferences", tags=["preferences"])


@router.get("/user/{user_id}")
async def get_user_preferences_public(
    user_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    Get another user's preferences (public view).
    Used for viewing someone else's profile.
    """
    result = await db.execute(
        select(Preference).where(Preference.user_id == user_id)
    )
    preferences = result.scalar_one_or_none()

    if not preferences:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Preferences not found for this user."
        )

    return preferences


@router.post("", response_model=PreferenceResponse, status_code=status.HTTP_201_CREATED)
async def create_preferences(
    preferences_data: PreferenceCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    Create user preferences.

    Creates or updates user preferences for roommate matching.
    Only one set of preferences per user is allowed.
    """
    # Check if preferences already exist for this user
    result = await db.execute(
        select(Preference).where(Preference.user_id == current_user.id)
    )
    existing_preferences = result.scalar_one_or_none()

    if existing_preferences:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Preferences already exist. Use PUT to update them."
        )

    # Create new preferences
    preferences = Preference(
        user_id=current_user.id
    )

    # Set basic fields
    update_data = preferences_data.model_dump(exclude_none=True, exclude={"preferred_areas"})
    for field, value in update_data.items():
        setattr(preferences, field, value)

    # Handle preferred_areas separately
    if preferences_data.preferred_areas:
        preferences.set_preferred_areas(preferences_data.preferred_areas)

    db.add(preferences)
    await db.commit()
    await db.refresh(preferences)

    return preferences


@router.get("", response_model=PreferenceResponse)
async def get_preferences(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    Get current user's preferences.

    Returns the user's lifestyle and accommodation preferences.
    """
    result = await db.execute(
        select(Preference).where(Preference.user_id == current_user.id)
    )
    preferences = result.scalar_one_or_none()

    if not preferences:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Preferences not found. Please create your preferences first."
        )

    return preferences


@router.put("", response_model=PreferenceResponse)
async def update_preferences(
    preferences_data: PreferenceUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    Update user preferences.

    Updates existing user preferences. Creates new preferences if they don't exist.
    """
    # Check if preferences exist
    result = await db.execute(
        select(Preference).where(Preference.user_id == current_user.id)
    )
    preferences = result.scalar_one_or_none()

    if preferences:
        # Update existing preferences
        update_data = preferences_data.model_dump(exclude_none=True, exclude={"preferred_areas"})
        for field, value in update_data.items():
            setattr(preferences, field, value)

        # Handle preferred_areas separately
        if preferences_data.preferred_areas is not None:
            preferences.set_preferred_areas(preferences_data.preferred_areas)

        await db.commit()
        await db.refresh(preferences)
        return preferences
    else:
        # Create new preferences
        new_preferences = Preference(user_id=current_user.id)

        update_data = preferences_data.model_dump(exclude_none=True, exclude={"preferred_areas"})
        for field, value in update_data.items():
            setattr(new_preferences, field, value)

        # Handle preferred_areas separately
        if preferences_data.preferred_areas:
            new_preferences.set_preferred_areas(preferences_data.preferred_areas)

        db.add(new_preferences)
        await db.commit()
        await db.refresh(new_preferences)
        return new_preferences


@router.delete("", status_code=status.HTTP_204_NO_CONTENT)
async def delete_preferences(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> None:
    """
    Delete user preferences.

    Removes the user's preference data.
    """
    result = await db.execute(
        select(Preference).where(Preference.user_id == current_user.id)
    )
    preferences = result.scalar_one_or_none()

    if not preferences:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Preferences not found"
        )

    await db.delete(preferences)
    await db.commit()
