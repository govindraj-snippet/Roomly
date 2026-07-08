"""
Matches API endpoints.

Provides endpoints for discovering and viewing compatible roommates.
"""
from typing import Any, List, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy import select, or_, and_
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.models.user import User
from app.models.preference import Preference
from app.models.safety import Block
from app.models.discovery import DiscoveryAction, Match
from app.api.deps import get_current_user
from app.services.matching_service import MatchingService, CompatibilityResult

router = APIRouter(prefix="/matches", tags=["matches"])


@router.get("")
async def get_matches(
    city: Optional[str] = Query(None, description="Filter by preferred city"),
    min_budget: Optional[int] = Query(None, description="Minimum rent budget"),
    max_budget: Optional[int] = Query(None, description="Maximum rent budget"),
    limit: int = Query(20, ge=1, le=50, description="Number of results to return"),
    offset: int = Query(0, ge=0, description="Number of results to skip"),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    Get compatible roommate matches.

    Returns a list of potential roommates sorted by compatibility score.
    Supports filtering by city and budget range.

    - **city**: Filter by preferred city
    - **min_budget**: Filter by minimum budget
    - **max_budget**: Filter by maximum budget
    - **limit**: Number of results (default 20, max 50)
    - **offset**: Pagination offset
    """
    # Get current user's preferences
    result = await db.execute(
        select(Preference).where(Preference.user_id == current_user.id)
    )
    my_preferences = result.scalar_one_or_none()

    if not my_preferences:
        return {
            "matches": [],
            "total": 0,
            "message": "Please complete your preferences first to see compatible matches"
        }

    # Build query for other users' preferences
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

    # Exclude users the current user has already taken any action on
    # (connect, pass, super_match — all hide from future discovery)
    result = await db.execute(
        select(DiscoveryAction.target_id).where(
            DiscoveryAction.actor_id == current_user.id
        )
    )
    actioned_ids = [row[0] for row in result.all()]

    if actioned_ids:
        query = query.where(Preference.user_id.not_in(actioned_ids))

    # Exclude users who are already connected (accepted match) with current user
    result = await db.execute(
        select(Match).where(
            and_(
                Match.status == 'accepted',
                or_(
                    Match.user1_id == current_user.id,
                    Match.user2_id == current_user.id
                )
            )
        )
    )
    accepted_matches = result.scalars().all()
    connected_ids = [
        m.user2_id if m.user1_id == current_user.id else m.user1_id
        for m in accepted_matches
    ]

    if connected_ids:
        query = query.where(Preference.user_id.not_in(connected_ids))

    # Apply filters
    if city:
        query = query.where(
            or_(
                Preference.preferred_city == city,
                Preference.preferred_city.ilike(f"%{city}%")
            )
        )

    if min_budget is not None:
        # Only show users whose max budget is at least min_budget
        query = query.where(
            or_(
                Preference.max_rent_budget.is_(None),
                Preference.max_rent_budget >= min_budget
            )
        )

    if max_budget is not None:
        # Only show users whose min budget is at most max_budget
        query = query.where(
            or_(
                Preference.min_rent_budget.is_(None),
                Preference.min_rent_budget <= max_budget
            )
        )

    # Execute query
    result = await db.execute(query)
    all_preferences = result.all()

    # Calculate compatibility scores
    matches_with_scores = []
    for their_pref, their_profile in all_preferences:
        try:
            compatibility = MatchingService.calculate_compatibility_score(
                my_preferences, current_user,
                their_pref, their_profile
            )

            # Skip if error in calculation
            if compatibility.score == 0 and compatibility.details.get('error'):
                continue

            matches_with_scores.append({
                'user': their_profile,
                'preferences': their_pref,
                'compatibility': compatibility.score,
                'factors': compatibility.factors,
                'details': compatibility.details,
                'compatibility_factors': MatchingService.get_compatibility_factors(compatibility)
            })
        except Exception as e:
            # Skip problematic matches
            continue

    # Sort by compatibility score (highest first)
    matches_with_scores.sort(key=lambda x: x['compatibility'], reverse=True)

    # Apply pagination
    total = len(matches_with_scores)
    paginated_matches = matches_with_scores[offset:offset + limit]

    # Format response
    formatted_matches = []
    for match in paginated_matches:
        user = match['user']
        pref = match['preferences']

        formatted_matches.append({
            'user': {
                'id': user.id,
                'name': user.name,
                'bio': user.bio,
                'profile_image_url': user.profile_image_url,
                'is_verified': user.is_verified
            },
            'preferences': {
                'preferred_city': pref.preferred_city,
                'preferred_areas': pref.preferred_areas_list,
                'min_rent_budget': pref.min_rent_budget,
                'max_rent_budget': pref.max_rent_budget,
                'room_type': pref.room_type,
                'smoking_preference': pref.smoking_preference,
                'drinking_preference': pref.drinking_preference,
                'dietary_preference': pref.dietary_preference,
                'sleep_schedule': pref.sleep_schedule,
                'cleanliness_level': pref.cleanliness_level,
                'guest_policy': pref.guest_policy,
                'work_pattern': pref.work_pattern,
                'user_type': pref.user_type
            },
            'compatibility_score': match['compatibility'],
            'compatibility_factors': match['compatibility_factors']
        })

    return {
        'matches': formatted_matches,
        'total': total,
        'limit': limit,
        'offset': offset
    }


@router.get("/{user_id}")
async def get_match_details(
    user_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    Get detailed compatibility analysis with a specific user.

    Returns detailed compatibility breakdown including scores for each category.
    """
    # Get current user's preferences
    result = await db.execute(
        select(Preference).where(Preference.user_id == current_user.id)
    )
    my_preferences = result.scalar_one_or_none()

    if not my_preferences:
        return {
            "error": "Please complete your preferences first"
        }

    # Get target user
    result = await db.execute(
        select(User).where(User.id == user_id)
    )
    target_user = result.scalar_one_or_none()

    if not target_user:
        return {
            "error": "User not found"
        }

    # Get target user's preferences
    result = await db.execute(
        select(Preference).where(Preference.user_id == user_id)
    )
    their_preferences = result.scalar_one_or_none()

    if not their_preferences:
        return {
            "error": "This user hasn't completed their preferences yet"
        }

    # Calculate compatibility
    compatibility = MatchingService.calculate_compatibility_score(
        my_preferences, current_user,
        their_preferences, target_user
    )

    # Format detailed response
    return {
        'user': {
            'id': target_user.id,
            'name': target_user.name,
            'bio': target_user.bio,
            'profile_image_url': target_user.profile_image_url,
            'is_verified': target_user.is_verified
        },
        'compatibility_score': compatibility.score,
        'breakdown': {
            'location': {
                'score': compatibility.factors.get('location', 0),
                'details': compatibility.details.get('location', {}),
                'max_score': 25
            },
            'budget': {
                'score': compatibility.factors.get('budget', 0),
                'details': compatibility.details.get('budget', {}),
                'max_score': 20
            },
            'habits': {
                'score': compatibility.factors.get('habits', 0),
                'details': compatibility.details.get('habits', {}),
                'max_score': 35
            },
            'cleanliness': {
                 'score': compatibility.factors.get('cleanliness', 0),
                'details': compatibility.details.get('cleanliness', {}),
                'max_score': 20
            }
        },
        'compatibility_factors': MatchingService.get_compatibility_factors(compatibility),
        'preferences': {
            'preferred_city': their_preferences.preferred_city,
            'preferred_areas': their_preferences.preferred_areas_list,
            'min_rent_budget': their_preferences.min_rent_budget,
            'max_rent_budget': their_preferences.max_rent_budget,
            'room_type': their_preferences.room_type,
            'smoking_preference': their_preferences.smoking_preference,
            'drinking_preference': their_preferences.drinking_preference,
            'dietary_preference': their_preferences.dietary_preference,
            'sleep_schedule': their_preferences.sleep_schedule,
            'cleanliness_level': their_preferences.cleanliness_level,
            'guest_policy': their_preferences.guest_policy,
            'work_pattern': their_preferences.work_pattern,
            'user_type': their_preferences.user_type,
            'pet_friendly': their_preferences.pet_friendly,
            'language_preference': their_preferences.language_preference,
            'gender_preference': their_preferences.gender_preference,
            'religion_preference': their_preferences.religion_preference,
        }
    }
