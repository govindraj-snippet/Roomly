"""
User Preference database model.
Stores user's lifestyle, accommodation, and location preferences for
compatibility matching.
"""
from datetime import datetime
from typing import Optional
from uuid import uuid4

from sqlalchemy import String, Integer, Text, JSON, Float, CheckConstraint, Index
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base, TimestampMixin

# Allowed radius search values (kilometers). Kept here so the ORM layer,
# the Pydantic schema layer, and the service layer all reference the same
# source of truth.
ALLOWED_SEARCH_RADII_KM = (1, 2, 5, 10)
DEFAULT_SEARCH_RADIUS_KM = 5


class Preference(Base, TimestampMixin):
    """
    User preference model for roommate compatibility matching.

    Each preference helps answer: "Can I live with this person?"
    """

    __tablename__ = "preferences"

    __table_args__ = (
        CheckConstraint(
            "search_radius_km IN (1, 2, 5, 10)",
            name="ck_preferences_search_radius_km",
        ),
        Index("ix_preferences_lat_lon", "latitude", "longitude"),
    )

    # User relation
    user_id: Mapped[str] = mapped_column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid4()),
        index=True
    )

    # Location Preferences (Search filters - not GPS based)
    preferred_city: Mapped[Optional[str]] = mapped_column(
        String(100),
        nullable=True,
        index=True
    )
    # JSON string for array storage - SQLite compatible
    preferred_areas: Mapped[Optional[dict]] = mapped_column(
        JSON,
        nullable=True,
        default=list
    )

    # ------------------------------------------------------------------
    # GPS Location Fields (Distance - 25% of compatibility score)
    #
    # Populated from the frontend's Google Places Autocomplete widget.
    # The backend NEVER calls Google APIs - it only persists what the
    # client sends.
    # ------------------------------------------------------------------
    current_address: Mapped[Optional[str]] = mapped_column(
        String(500),
        nullable=True
    )  # Full formatted address string from Places Autocomplete
    current_area: Mapped[Optional[str]] = mapped_column(
        String(150),
        nullable=True,
        index=True
    )  # Locality / neighborhood
    current_city: Mapped[Optional[str]] = mapped_column(
        String(100),
        nullable=True,
        index=True
    )  # City derived from the selected place
    latitude: Mapped[Optional[float]] = mapped_column(
        Float,
        nullable=True
    )
    longitude: Mapped[Optional[float]] = mapped_column(
        Float,
        nullable=True
    )
    search_radius_km: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=DEFAULT_SEARCH_RADIUS_KM,
        server_default=str(DEFAULT_SEARCH_RADIUS_KM)
    )  # One of: 1, 2, 5, 10

    # Budget Preferences (Must align for shared expenses - 25% of compatibility score)
    min_rent_budget: Mapped[Optional[int]] = mapped_column(
        Integer,
        nullable=True
    )
    max_rent_budget: Mapped[Optional[int]] = mapped_column(
        Integer,
        nullable=True
    )

    # Room Requirements
    room_type: Mapped[Optional[str]] = mapped_column(
        String(50),
        nullable=True
    )  # 'private', 'shared', 'any'

    # Lifestyle Habits (Daily compatibility - 30% of compatibility score)

    # Smoking preference
    smoking_preference: Mapped[Optional[str]] = mapped_column(
        String(20),
        nullable=True
    )  # 'non_smoker', 'smoker', 'occasional', 'no_preference'

    # Drinking preference
    drinking_preference: Mapped[Optional[str]] = mapped_column(
        String(20),
        nullable=True
    )  # 'non_drinker', 'social_drinker', 'regular_drinker', 'no_preference'

    # Dietary preference (Food - 10% of compatibility score)
    dietary_preference: Mapped[Optional[str]] = mapped_column(
        String(50),
        nullable=True
    )  # 'vegetarian', 'vegan', 'non_vegetarian', 'eggetarian', 'any'

    # Sleep schedule (Critical for co-living harmony)
    sleep_schedule: Mapped[Optional[str]] = mapped_column(
        String(20),
        nullable=True
    )  # 'early_bird', 'night_owl', 'flexible'

    # Cleanliness level (Major source of conflict)
    cleanliness_level: Mapped[Optional[int]] = mapped_column(
        Integer,
        nullable=True
    )  # 1 (very relaxed) to 5 (very particular)

    # Guest Policy (Privacy considerations)
    guest_policy: Mapped[Optional[str]] = mapped_column(
        String(20),
        nullable=True
    )  # 'never', 'rarely', 'occasionally', 'frequently', 'no_preference'

    # Work Pattern (Affects home usage)
    work_pattern: Mapped[Optional[str]] = mapped_column(
        String(50),
        nullable=True
    )  # 'wfh', 'office', 'student', 'freelance', 'other'

    # Additional preferences
    additional_notes: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True
    )

    @property
    def preferred_areas_list(self) -> list[str]:
        """Get preferred_areas as a list."""
        if self.preferred_areas is None:
            return []
        if isinstance(self.preferred_areas, list):
            return self.preferred_areas
        if isinstance(self.preferred_areas, dict):
            return list(self.preferred_areas.values()) if self.preferred_areas else []
        return []

    def set_preferred_areas(self, areas: list[str]) -> None:
        """Set preferred_areas from a list."""
        # Store as list in JSON field
        self.preferred_areas = areas if areas else None  # type: ignore

    @property
    def has_coordinates(self) -> bool:
        """Whether this user has a usable GPS location set."""
        return self.latitude is not None and self.longitude is not None

    def __repr__(self) -> str:
        return (
            f"<Preference(user_id={self.user_id}, city={self.preferred_city}, "
            f"budget={self.min_rent_budget}-{self.max_rent_budget}, "
            f"lat={self.latitude}, lng={self.longitude}, "
            f"radius_km={self.search_radius_km})>"
        )