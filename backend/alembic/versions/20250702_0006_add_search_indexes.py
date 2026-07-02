"""Add search performance indexes

Revision ID: 006
Revises: 005
Create Date: 2025-07-02

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = "006"
down_revision: Union[str, None] = "005"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, None] = None


def upgrade() -> None:
    """Add indexes for search performance."""

    # Add indexes to preferences table for search filters
    op.create_index(
        "ix_preferences_min_rent_budget",
        "preferences",
        ["min_rent_budget"]
    )
    op.create_index(
        "ix_preferences_max_rent_budget",
        "preferences",
        ["max_rent_budget"]
    )
    op.create_index(
        "ix_preferences_room_type",
        "preferences",
        ["room_type"]
    )
    op.create_index(
        "ix_preferences_smoking_preference",
        "preferences",
        ["smoking_preference"]
    )
    op.create_index(
        "ix_preferences_drinking_preference",
        "preferences",
        ["drinking_preference"]
    )
    op.create_index(
        "ix_preferences_dietary_preference",
        "preferences",
        ["dietary_preference"]
    )
    op.create_index(
        "ix_preferences_sleep_schedule",
        "preferences",
        ["sleep_schedule"]
    )
    op.create_index(
        "ix_preferences_cleanliness_level",
        "preferences",
        ["cleanliness_level"]
    )

    # Add composite index for budget range queries
    op.create_index(
        "ix_preferences_budget_range",
        "preferences",
        ["min_rent_budget", "max_rent_budget"]
    )


def downgrade() -> None:
    """Drop search performance indexes."""

    op.drop_index("ix_preferences_budget_range", table_name="preferences")
    op.drop_index("ix_preferences_cleanliness_level", table_name="preferences")
    op.drop_index("ix_preferences_sleep_schedule", table_name="preferences")
    op.drop_index("ix_preferences_dietary_preference", table_name="preferences")
    op.drop_index("ix_preferences_drinking_preference", table_name="preferences")
    op.drop_index("ix_preferences_smoking_preference", table_name="preferences")
    op.drop_index("ix_preferences_room_type", table_name="preferences")
    op.drop_index("ix_preferences_max_rent_budget", table_name="preferences")
    op.drop_index("ix_preferences_min_rent_budget", table_name="preferences")
