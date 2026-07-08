"""
Matches API endpoints.

Provides endpoints for discovering and viewing compatible roommates,
including GPS radius-based nearby matching using the Haversine formula.
"""
from typing import Any, List, Literal, Optional, Tuple
from fastapi import APIRouter, Depends, Query
from sqlalchemy import select, or_, and_
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.models.user import User
from app.models.preference import Preference, DEFAULT_SEARCH_RADIUS_KM
from app.models.safety import Block
from app.api.deps import get_current_user
from app.services.matching_service import MatchingService, CompatibilityResult
from app.services.nearby_service import NearbyService
from app.services.distance_service import DistanceService

router = APIRouter(prefix="/matches", tags=["matches"])

# Must stay in sync with app.models.preference.ALLOWED_SEARCH_RADII_KM
SearchRadiusKm = Literal[1, 2, 5, 10]


@router.get("")
async def get_matches(
    city: Optional[str] = Query(None, description="Filter by preferred city"),
    min_budget: Optional[int] = Query(None, description="Minimum rent budget"),
    max_budget: Optional[int] = Query(None, description="Maximum rent budget"),
    latitude: Optional[float] = Query(
        None, ge=-90, le=90, description="Override latitude for this search (defaults to your saved location)"
    ),
    longitude: Optional[float] = Query(
        None, ge=-180, le=180, description="Override longitude for this search (defaults to your saved location)"
    ),
    radius_km: Optional[SearchRadiusKm] = Query(
        None, description="Override search radius in km: 1, 2, 5, or 10 (defaults to your saved radius)"
    ),
    limit: int = Query(20, ge=1, le=50, description="Number of results to return"),
    offset: int = Query(0, ge=0, description="Number of results to skip"),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    Get compatible roommate matches.

    Returns a list of potential roommates sorted by compatibility score.

    When the current user (or the request) has GPS coordinates available,
    candidates are first restricted to those within the search radius using
    a bounding-box pre-filter plus an exact Haversine distance check, and
    distance becomes part of the compatibility score. If no GPS data is
    available, matching falls back to the previous city/budget based
    behaviour so existing users without a saved location keep working.

    - **city**: Filter by preferred city
    - **min_budget**: Filter by minimum budget
    - **max_budget**: Filter by maximum budget
    - **latitude/longitude**: Override the search center for this request
    - **radius_km**: Override the search radius for this request (1, 2, 5, 10)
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

    # Resolve search center/radius: explicit query params take precedence
    # over the user's saved preferences, so the API contract stays stable
    # whether or not the frontend has saved a location yet.
    search_lat = latitude if latitude is not None else my_preferences.latitude
    search_lng = longitude if longitude is not None else my_preferences.longitude
    search_radius = radius_km if radius_km is not None else (
        my_preferences.search_radius_km or DEFAULT_SEARCH_RADIUS_KM
    )

    location_enabled = DistanceService.has_coordinates(search_lat, search_lng)

    # candidate_pairs: (their_preferences, their_profile, distance_km_or_None)
    candidate_pairs: List[Tuple[Preference, User, Optional[float]]] = []

    if location_enabled:
        nearby_candidates = await NearbyService.find_nearby_candidates(
            db=db,
            current_user_id=current_user.id,
            latitude=search_lat,
            longitude=search_lng,
            radius_km=search_radius,
        )
        candidate_pairs = [
            (c.preference, c.user, c.distance_km) for c in nearby_candidates
        ]

        # Apply optional city/budget filters in-application. The candidate
        # set is already narrowed by the bounding box, so this stays cheap.
        if city:
            city_lower = city.lower()
            candidate_pairs = [
                cp for cp in candidate_pairs
                if cp[0].preferred_city and city_lower in cp[0].preferred_city.lower()
            ]
        if min_budget is not None:
            candidate_pairs = [
                cp for cp in candidate_pairs
                if not cp[0].max_rent_budget or cp[0].max_rent_budget >= min_budget
            ]
        if max_budget is not None:
            candidate_pairs = [
                cp for cp in candidate_pairs
                if not cp[0].min_rent_budget or cp[0].min_rent_budget <= max_budget
            ]
    else:
        # Fallback: original city/budget query-based candidate discovery.
        query = select(Preference, User).join(
            User, Preference.user_id == User.id
        ).where(
            Preference.user_id != current_user.id,
            User.is_active == True
        )

        result = await db.execute(
            select(Block.blocked_user_id).where(
                Block.blocker_id == current_user.id
            )
        )
        blocked_ids = [row[0] for row in result.all()]

        if blocked_ids:
            query = query.where(Preference.user_id.not_in(blocked_ids))

        if city:
            query = query.where(
                or_(
                    Preference.preferred_city == city,
                    Preference.preferred_city.ilike(f"%{city}%")
                )
            )

        if min_budget is not None:
            query = query.where(
                or_(
                    Preference.max_rent_budget.is_(None),
                    Preference.max_rent_budget >= min_budget
                )
            )

        if max_budget is not None:
            query = query.where(
                or_(
                    Preference.min_rent_budget.is_(None),
                    Preference.min_rent_budget <= max_budget
                )
            )

        result = await db.execute(query)
        candidate_pairs = [(pref, user, None) for pref, user in result.all()]

    # Calculate compatibility scores
    matches_with_scores = []
    for their_pref, their_profile, distance_km in candidate_pairs:
        try:
            compatibility = MatchingService.calculate_compatibility_score(
                my_preferences, current_user,
                their_pref, their_profile,
                distance_km=distance_km,
            )

            if compatibility.score == 0 and compatibility.details.get('error'):
                continue

            matches_with_scores.append({
                'user': their_profile,
                'preferences': their_pref,
                'distance_km': distance_km,
                'compatibility': compatibility.score,
                'factors': compatibility.factors,
                'details': compatibility.details,
                'compatibility_factors': MatchingService.get_compatibility_factors(compatibility)
            })
        except Exception:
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
                'current_address': pref.current_address,
                'current_area': pref.current_area,
                'current_city': pref.current_city,
                'min_rent_budget': pref.min_rent_budget,
                'max_rent_budget': pref.max_rent_budget,
                'room_type': pref.room_type,
                'smoking_preference': pref.smoking_preference,
                'drinking_preference': pref.drinking_preference,
                'dietary_preference': pref.dietary_preference,
                'sleep_schedule': pref.sleep_schedule,
                'cleanliness_level': pref.cleanliness_level,
                'guest_policy': pref.guest_policy,
                'work_pattern': pref.work_pattern
            },
            'distance_km': match['distance_km'],
            'compatibility_score': match['compatibility'],
            'compatibility_factors': match['compatibility_factors']
        })

    return {
        'matches': formatted_matches,
        'total': total,
        'limit': limit,
        'offset': offset,
        'location_enabled': location_enabled,
        'search_radius_km': search_radius if location_enabled else None,
    }


@router.get("/{user_id}")
async def get_match_details(
    user_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    Get detailed compatibility analysis with a specific user.

    Returns detailed compatibility breakdown including scores for each
    category: distance, budget, lifestyle, food, and age.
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

    # Compute exact distance up front if both users have GPS coordinates
    distance_km: Optional[float] = None
    if my_preferences.has_coordinates and their_preferences.has_coordinates:
        distance_km = DistanceService.haversine_distance_km(
            my_preferences.latitude, my_preferences.longitude,
            their_preferences.latitude, their_preferences.longitude
        )

    # Calculate compatibility
    compatibility = MatchingService.calculate_compatibility_score(
        my_preferences, current_user,
        their_preferences, target_user,
        distance_km=distance_km,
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
        'distance_km': distance_km,
        'compatibility_score': compatibility.score,
        'breakdown': {
            'distance': {
                'score': compatibility.factors.get('distance', 0),
                'details': compatibility.details.get('distance', {}),
                'max_score': 25
            },
            'budget': {
                'score': compatibility.factors.get('budget', 0),
                'details': compatibility.details.get('budget', {}),
                'max_score': 25
            },
            'lifestyle': {
                'score': compatibility.factors.get('lifestyle', 0),
                'details': compatibility.details.get('lifestyle', {}),
                'max_score': 30
            },
            'food': {
                'score': compatibility.factors.get('food', 0),
                'details': compatibility.details.get('food', {}),
                'max_score': 10
            },
            'age': {
                'score': compatibility.factors.get('age', 0),
                'details': compatibility.details.get('age', {}),
                'max_score': 10
            }
        },
        'compatibility_factors': MatchingService.get_compatibility_factors(compatibility)
    }