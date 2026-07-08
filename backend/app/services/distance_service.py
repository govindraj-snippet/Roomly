"""
Distance Service - Haversine-based geographic distance calculations.

This module is intentionally decoupled from the ORM layer and from FastAPI so
the underlying distance strategy can evolve (in-memory Haversine today,
SQL-level Haversine, or a future PostGIS ST_DWithin implementation) without
changing any caller's public API contract.
"""
import math
from dataclasses import dataclass
from typing import Optional, Tuple

# Mean Earth radius in kilometers (IUGG value).
EARTH_RADIUS_KM: float = 6371.0088

# Supported radius search buckets, as required by the product spec.
ALLOWED_SEARCH_RADII_KM: Tuple[int, ...] = (1, 2, 5, 10)
DEFAULT_SEARCH_RADIUS_KM: int = 5

# Approximate kilometers per degree of latitude, used for the bounding-box
# pre-filter. This is a constant (latitude lines are equally spaced), while
# the longitude equivalent depends on the latitude via cos(lat).
KM_PER_DEGREE_LATITUDE: float = 111.045


@dataclass(frozen=True)
class Coordinates:
    """A simple latitude/longitude pair."""
    latitude: float
    longitude: float


class DistanceService:
    """Stateless service for geographic distance calculations."""

    @staticmethod
    def haversine_distance_km(
        lat1: float,
        lon1: float,
        lat2: float,
        lon2: float,
    ) -> float:
        """
        Calculate the great-circle distance between two points on Earth
        using the Haversine formula.

        Args:
            lat1: Latitude of point 1 in decimal degrees.
            lon1: Longitude of point 1 in decimal degrees.
            lat2: Latitude of point 2 in decimal degrees.
            lon2: Longitude of point 2 in decimal degrees.

        Returns:
            Distance between the two points in kilometers, rounded to 3 decimals.
        """
        phi1 = math.radians(lat1)
        phi2 = math.radians(lat2)
        delta_phi = math.radians(lat2 - lat1)
        delta_lambda = math.radians(lon2 - lon1)

        a = (
            math.sin(delta_phi / 2) ** 2
            + math.cos(phi1) * math.cos(phi2) * math.sin(delta_lambda / 2) ** 2
        )
        c = 2 * math.atan2(math.sqrt(a), math.sqrt(max(0.0, 1 - a)))
        distance_km = EARTH_RADIUS_KM * c

        return round(distance_km, 3)

    @staticmethod
    def is_within_radius(
        lat1: float,
        lon1: float,
        lat2: float,
        lon2: float,
        radius_km: float,
    ) -> bool:
        """Return True if point 2 lies within radius_km of point 1."""
        return DistanceService.haversine_distance_km(lat1, lon1, lat2, lon2) <= radius_km

    @staticmethod
    def bounding_box(
        latitude: float,
        longitude: float,
        radius_km: float,
    ) -> Tuple[float, float, float, float]:
        """
        Compute a latitude/longitude bounding box around a point.

        This is a cheap pre-filter meant to be applied at the SQL layer
        (e.g. WHERE latitude BETWEEN :min_lat AND :max_lat AND longitude
        BETWEEN :min_lon AND :max_lon) before the precise Haversine
        calculation runs in application code to discard the corners of the
        square that fall outside the true circular radius. The same box (or
        this whole method) can later be swapped for a PostGIS ST_DWithin /
        GiST index query without changing the public API contract of any
        caller.

        Args:
            latitude: Center point latitude.
            longitude: Center point longitude.
            radius_km: Radius in kilometers.

        Returns:
            Tuple of (min_lat, max_lat, min_lon, max_lon).
        """
        lat_delta = radius_km / KM_PER_DEGREE_LATITUDE

        # Guard against divide-by-zero / blow-up near the poles.
        cos_lat = max(math.cos(math.radians(latitude)), 1e-6)
        lon_delta = radius_km / (KM_PER_DEGREE_LATITUDE * cos_lat)

        min_lat = latitude - lat_delta
        max_lat = latitude + lat_delta
        min_lon = longitude - lon_delta
        max_lon = longitude + lon_delta

        return (min_lat, max_lat, min_lon, max_lon)

    @staticmethod
    def validate_search_radius(radius_km: int) -> int:
        """
        Validate that a search radius is one of the supported values.

        Args:
            radius_km: Requested radius in kilometers.

        Returns:
            The validated radius.

        Raises:
            ValueError: If radius_km is not one of the allowed values.
        """
        if radius_km not in ALLOWED_SEARCH_RADII_KM:
            raise ValueError(
                f"search_radius_km must be one of {ALLOWED_SEARCH_RADII_KM}, got {radius_km}"
            )
        return radius_km

    @staticmethod
    def has_coordinates(latitude: Optional[float], longitude: Optional[float]) -> bool:
        """Check whether both latitude and longitude are present."""
        return latitude is not None and longitude is not None


# Convenience singleton for callers that prefer an instance over static calls.
distance_service = DistanceService()