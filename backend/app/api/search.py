"""
Search API endpoints.

Provides advanced search functionality for finding compatible roommates.
"""
from typing import Any, List, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy import select, or_, and_
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.models.user import User
from app.models.preference import Preference
from app.models.safety import Block
from app.api.deps import get_current_user

router = APIRouter(prefix="/search", tags=["search"])


@router.get("")
async def search_users(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
    city: Optional[str] = Query(None, description="Filter by city"),
    min_budget: Optional[int] = Query(None, description="Minimum rent budget"),
    max_budget: Optional[int] = Query(None, description="Maximum rent budget"),
    room_type: Optional[str] = Query(None, description="Room type: private, shared, any"),
    smoking: Optional[str] = Query(None, description="Smoking preference"),
    drinking: Optional[str] = Query(None, description="Drinking preference"),
    dietary: Optional[str] = Query(None, description="Dietary preference"),
    sleep_schedule: Optional[str] = Query(None, description="Sleep schedule"),
    cleanliness: Optional[int] = Query(None, ge=1, le=5, description="Cleanliness level (1-5)"),
    limit: int = Query(20, ge=1, le=50, description="Number of results"),
    offset: int = Query(0, ge=0, description="Pagination offset"),
) -> Any:
    """
    Search for users with advanced filters.

    Returns users matching the specified criteria, excluding:
    - Current user
    - Users without preferences
    - Blocked users (when implemented)
    """
    # Build base query - join users with preferences
    query = select(Preference, User).join(
        User, Preference.user_id == User.id
    ).where(
        Preference.user_id != current_user.id,  # Exclude self
        User.is_active == True  # Only active users
    )

    # Exclude blocked users
    result = await db.execute(
        select(Block.blocked_user_id).where(
            Block.blocker_id == current_user.id
        )
    )
    blocked_ids = [row[0] for row in result.all()]

    if blocked_ids:
        query = query.where(Preference.user_id.not_in(blocked_ids))

    # Apply filters
    if city:
        # Filter by city (case-insensitive partial match)
        query = query.where(
            or_(
                Preference.preferred_city.ilike(f"%{city}%"),
                Preference.preferred_city == city
            )
        )

    if min_budget is not None:
        # Users whose max budget is at least min_budget
        query = query.where(
            or_(
                Preference.max_rent_budget.is_(None),
                Preference.max_rent_budget >= min_budget
            )
        )

    if max_budget is not None:
        # Users whose min budget is at most max_budget
        query = query.where(
            or_(
                Preference.min_rent_budget.is_(None),
                Preference.min_rent_budget <= max_budget
            )
        )

    if room_type:
        query = query.where(Preference.room_type == room_type)

    if smoking:
        query = query.where(Preference.smoking_preference == smoking)

    if drinking:
        query = query.where(Preference.drinking_preference == drinking)

    if dietary:
        query = query.where(Preference.dietary_preference == dietary)

    if sleep_schedule:
        query = query.where(Preference.sleep_schedule == sleep_schedule)

    if cleanliness is not None:
        query = query.where(Preference.cleanliness_level == cleanliness)

    # Execute query
    result = await db.execute(query)
    all_results = result.all()

    # Format response
    formatted_results = []
    for pref, user in all_results:
        formatted_results.append({
            "user": {
                "id": user.id,
                "name": user.name,
                "bio": user.bio,
                "profile_image_url": user.profile_image_url,
                "is_verified": user.is_verified
            },
            "preferences": {
                "preferred_city": pref.preferred_city,
                "preferred_areas": pref.preferred_areas_list if hasattr(pref, 'preferred_areas_list') else [],
                "min_rent_budget": pref.min_rent_budget,
                "max_rent_budget": pref.max_rent_budget,
                "room_type": pref.room_type,
                "smoking_preference": pref.smoking_preference,
                "drinking_preference": pref.drinking_preference,
                "dietary_preference": pref.dietary_preference,
                "sleep_schedule": pref.sleep_schedule,
                "cleanliness_level": pref.cleanliness_level,
                "guest_policy": pref.guest_policy,
                "work_pattern": pref.work_pattern
            }
        })

    # Apply pagination
    total = len(formatted_results)
    paginated_results = formatted_results[offset:offset + limit]

    return {
        "results": paginated_results,
        "total": total,
        "limit": limit,
        "offset": offset,
        "filters_applied": {
            "city": city,
            "min_budget": min_budget,
            "max_budget": max_budget,
            "room_type": room_type,
            "smoking": smoking,
            "drinking": drinking,
            "dietary": dietary,
            "sleep_schedule": sleep_schedule,
            "cleanliness": cleanliness
        }
    }


@router.get("/filters")
async def get_search_filters() -> Any:
    """
    Get available filter options and their valid values.

    Returns the enum values for various search filters.
    """
    return {
        "room_types": ["private", "shared", "any"],
        "smoking_preferences": ["non_smoker", "smoker", "occasional", "no_preference"],
        "drinking_preferences": ["non_drinker", "social_drinker", "regular_drinker", "no_preference"],
        "dietary_preferences": ["any", "vegetarian", "vegan", "non_vegetarian", "eggetarian"],
        "sleep_schedules": ["early_bird", "night_owl", "flexible"],
        "cleanliness_levels": [1, 2, 3, 4, 5],
        "guest_policies": ["never", "rarely", "occasionally", "frequently", "no_preference"],
        "work_patterns": ["wfh", "office", "student", "freelance", "other"]
    }
