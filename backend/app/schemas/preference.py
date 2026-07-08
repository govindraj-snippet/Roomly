"""
Pydantic schemas for User Preference operations.
"""
from typing import Optional, List, Any
from pydantic import BaseModel, Field, field_validator, field_serializer


class PreferenceBase(BaseModel):
    """Base preference schema with common fields."""

    # Location Preferences
    preferred_city: Optional[str] = Field(None, max_length=100, description="Preferred city")
    preferred_areas: Optional[List[str]] = Field(None, description="Preferred areas within city")

    # Budget Preferences
    min_rent_budget: Optional[int] = Field(None, ge=0, description="Minimum rent budget")
    max_rent_budget: Optional[int] = Field(None, ge=0, description="Maximum rent budget")

    # Room Requirements
    room_type: Optional[str] = Field(None, max_length=50, description="Room type preference")
    user_type: Optional[str] = Field(None, max_length=50, description="User intent: have_room or need_room")

    # Lifestyle Habits
    smoking_preference: Optional[str] = Field(
        None,
        max_length=20,
        description="Smoking preference: non_smoker, smoker, occasional, no_preference"
    )
    drinking_preference: Optional[str] = Field(
        None,
        max_length=20,
        description="Drinking preference: non_drinker, social_drinker, regular_drinker, no_preference"
    )
    dietary_preference: Optional[str] = Field(
        None,
        max_length=50,
        description="Dietary preference: vegetarian, vegan, non_vegetarian, eggetarian, any"
    )
    sleep_schedule: Optional[str] = Field(
        None,
        max_length=20,
        description="Sleep schedule: early_bird, night_owl, flexible"
    )

    # Cleanliness Level
    cleanliness_level: Optional[int] = Field(
        None,
        ge=1,
        le=5,
        description="Cleanliness level from 1 (relaxed) to 5 (particular)"
    )

    # Guest Policy
    guest_policy: Optional[str] = Field(
        None,
        max_length=20,
        description="Guest policy: never, rarely, occasionally, frequently, no_preference"
    )

    # Work Pattern
    work_pattern: Optional[str] = Field(
        None,
        max_length=50,
        description="Work pattern: wfh, office, student, freelance, other"
    )

    preferred_state: Optional[str] = Field(None, max_length=100, description="Preferred state")
    language_preference: Optional[str] = Field(None, max_length=100, description="Language preference")
    gender_preference: Optional[str] = Field(None, max_length=50, description="Gender preference")
    religion_preference: Optional[str] = Field(None, max_length=100, description="Religion preference")
    pet_friendly: Optional[bool] = Field(True, description="Pet friendly")

    # Additional Notes
    additional_notes: Optional[str] = Field(None, description="Any additional preferences or notes")

    @field_validator('room_type')
    @classmethod
    def validate_room_type(cls, v):
        """Validate room_type values."""
        if v is not None and v not in ['private', 'shared', 'any']:
            raise ValueError('room_type must be one of: private, shared, any')
        return v

    @field_validator('user_type')
    @classmethod
    def validate_user_type(cls, v):
        """Validate user_type values."""
        if v is not None and v not in ['have_room', 'need_room']:
            raise ValueError('user_type must be one of: have_room, need_room')
        return v

    @field_validator('smoking_preference')
    @classmethod
    def validate_smoking_preference(cls, v):
        """Validate smoking_preference values."""
        if v is not None and v not in ['non_smoker', 'smoker', 'occasional', 'no_preference']:
            raise ValueError('smoking_preference must be one of: non_smoker, smoker, occasional, no_preference')
        return v

    @field_validator('drinking_preference')
    @classmethod
    def validate_drinking_preference(cls, v):
        """Validate drinking_preference values."""
        if v is not None and v not in ['non_drinker', 'social_drinker', 'regular_drinker', 'no_preference']:
            raise ValueError('drinking_preference must be one of: non_drinker, social_drinker, regular_drinker, no_preference')
        return v

    @field_validator('sleep_schedule')
    @classmethod
    def validate_sleep_schedule(cls, v):
        """Validate sleep_schedule values."""
        if v is not None and v not in ['early_bird', 'night_owl', 'flexible']:
            raise ValueError('sleep_schedule must be one of: early_bird, night_owl, flexible')
        return v

    @field_validator('guest_policy')
    @classmethod
    def validate_guest_policy(cls, v):
        """Validate guest_policy values."""
        if v is not None and v not in ['never', 'rarely', 'occasionally', 'frequently', 'no_preference']:
            raise ValueError('guest_policy must be one of: never, rarely, occasionally, frequently, no_preference')
        return v


class PreferenceCreate(PreferenceBase):
    """Schema for creating preferences."""
    pass


class PreferenceUpdate(PreferenceBase):
    """Schema for updating preferences."""
    pass


class PreferenceResponse(PreferenceBase):
    """Schema for preference response."""

    user_id: str

    # Override preferred_areas to handle JSON serialization
    @field_serializer('preferred_areas')
    def serialize_preferred_areas(self, value: Any) -> List[str]:
        """Serialize preferred_areas from JSON to list."""
        if value is None:
            return []
        if isinstance(value, list):
            return value
        if isinstance(value, dict):
            # Handle JSON dict representation
            return list(value.values()) if value else []
        return []

    class Config:
        """Pydantic config."""
        from_attributes = True
