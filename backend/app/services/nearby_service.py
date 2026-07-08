"""
Nearby Service - GPS-based roommate discovery.

Business logic for finding users within a given radius of a point.
Combines a cheap bounding-box SQL pre-filter with an exact Haversine
distance calculation in application code. Because the pre-filter is a plain
SQL WHERE clause, this can later be replaced by a PostGIS ST_DWithin query
(or the box swapped for a GiST index lookup) without changing the method
signature or the API contract of any router that calls it.
"""
from dataclasses import dataclass
from typing import List, Optional, Sequence

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.preference import Preference
from app.models.user import User
from app.models.safety import Block
from app.services.distance_service import DistanceService, DEFAULT_SEARCH_RADIUS_KM


@dataclass
class NearbyCandidate:
    """A candidate user found within a search radius, with distance attached."""
    user: User
    preference: Preference
    distance_km: float


class NearbyService:
    """Service for locating nearby users using the Haversine formula."""

    @staticmethod
    async def _get_blocked_user_ids(db: AsyncSession, current_user_id: str) -> List[str]:
        """Get the list of user ids blocked by current_user_id."""
        result = await db.execute(
            select(Block.blocked_user_id).where(Block.blocker_id == current_user_id)
        )
        return [row[0] for row in result.all()]

    @staticmethod
    async def find_nearby_candidates(
        db: AsyncSession,
        current_user_id: str,
        latitude: float,
        longitude: float,
        radius_km: int = DEFAULT_SEARCH_RADIUS_KM,
        exclude_user_ids: Optional[Sequence[str]] = None,
    ) -> List[NearbyCandidate]:
        """
        Find active users within radius_km of (latitude, longitude).

        Performance note: this issues one bounding-box query (indexed via
        ix_preferences_lat_lon) instead of scanning every user, then filters
        the box down to the true circular radius using an exact Haversine
        calculation in Python. For very large tables, the bounding-box query
        alone keeps this sub-linear even without PostGIS.

        Args:
            db: Database session.
            current_user_id: ID of the searching user (excluded from results).
            latitude: Center point latitude.
            longitude: Center point longitude.
            radius_km: Search radius in kilometers (1, 2, 5, or 10).
            exclude_user_ids: Additional user IDs to exclude from results.

        Returns:
            List of NearbyCandidate, sorted by ascending distance.
        """
        DistanceService.validate_search_radius(radius_km)

        min_lat, max_lat, min_lon, max_lon = DistanceService.bounding_box(
            latitude, longitude, radius_km
        )

        excluded_ids = set(exclude_user_ids or [])
        excluded_ids.add(current_user_id)

        blocked_ids = await NearbyService._get_blocked_user_ids(db, current_user_id)
        excluded_ids.update(blocked_ids)

        query = (
            select(Preference, User)
            .join(User, Preference.user_id == User.id)
            .where(
                Preference.latitude.is_not(None),
                Preference.longitude.is_not(None),
                Preference.latitude.between(min_lat, max_lat),
                Preference.longitude.between(min_lon, max_lon),
                User.is_active.is_(True),
                Preference.user_id.not_in(excluded_ids),
            )
        )

        result = await db.execute(query)
        rows = result.all()

        candidates: List[NearbyCandidate] = []
        for preference, user in rows:
            distance_km = DistanceService.haversine_distance_km(
                latitude, longitude, preference.latitude, preference.longitude
            )
            # The bounding box is a square; discard the corners that fall
            # outside the true circular radius.
            if distance_km <= radius_km:
                candidates.append(
                    NearbyCandidate(user=user, preference=preference, distance_km=distance_km)
                )

        candidates.sort(key=lambda candidate: candidate.distance_km)
        return candidates