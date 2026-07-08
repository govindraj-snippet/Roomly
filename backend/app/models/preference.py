"""
User Preference database model.
Stores user's lifestyle and accommodation preferences for compatibility matching.
"""
from datetime import datetime
from typing import Optional
from uuid import uuid4

from sqlalchemy import String, Integer, Text, JSON, Boolean
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base, TimestampMixin


class Preference(Base, TimestampMixin):
    """
    User preference model for roommate compatibility matching.

    Each preference helps answer: "Can I live with this person?"
    """

    __tablename__ = "preferences"

    # User relation
    user_id: Mapped[str] = mapped_column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid4()),
        index=True
    )

    # Location Preferences (Critical for logistics - 25% of compatibility score)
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

    # Budget Preferences (Must align for shared expenses - 20% of compatibility score)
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

    # User intent type — core matching dimension
    user_type: Mapped[Optional[str]] = mapped_column(
        String(50),
        nullable=True
    )  # 'have_room' (I have a room, need roommate) | 'need_room' (need room + roommate)

    # Lifestyle Habits (Daily compatibility - 35% of compatibility score)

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

    # Dietary preference
    dietary_preference: Mapped[Optional[str]] = mapped_column(
        String(50),
        nullable=True
    )  # 'vegetarian', 'vegan', 'non_vegetarian', 'eggetarian', 'any'

    # Sleep schedule (Critical for co-living harmony)
    sleep_schedule: Mapped[Optional[str]] = mapped_column(
        String(20),
        nullable=True
    )  # 'early_bird', 'night_owl', 'flexible'

    # Cleanliness level (Major source of conflict - 20% of compatibility score)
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

    preferred_state: Mapped[Optional[str]] = mapped_column(
        String(100),
        nullable=True
    )

    language_preference: Mapped[Optional[str]] = mapped_column(
        String(100),
        nullable=True
    )

    gender_preference: Mapped[Optional[str]] = mapped_column(
        String(50),
        nullable=True
    )

    religion_preference: Mapped[Optional[str]] = mapped_column(
        String(100),
        nullable=True
    )

    pet_friendly: Mapped[Optional[bool]] = mapped_column(
        Boolean,
        default=True,
        nullable=True
    )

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

    def __repr__(self) -> str:
        return f"<Preference(user_id={self.user_id}, city={self.preferred_city}, budget={self.min_rent_budget}-{self.max_rent_budget})>"
