"""Add preferences table

Revision ID: 002
Revises: 001
Create Date: 2025-07-02

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = "002"
down_revision: Union[str, None] = "001"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Create preferences table."""
    op.create_table(
        "preferences",
        sa.Column(
            "user_id",
            sa.String(36),
            primary_key=True,
        ),
        sa.Column(
            "preferred_city",
            sa.String(100),
            nullable=True,
        ),
        sa.Column(
            "preferred_areas",
            sa.ARRAY(sa.String(100)),
            nullable=True,
        ),
        sa.Column(
            "min_rent_budget",
            sa.Integer(),
            nullable=True,
        ),
        sa.Column(
            "max_rent_budget",
            sa.Integer(),
            nullable=True,
        ),
        sa.Column(
            "room_type",
            sa.String(50),
            nullable=True,
        ),
        sa.Column(
            "smoking_preference",
            sa.String(20),
            nullable=True,
        ),
        sa.Column(
            "drinking_preference",
            sa.String(20),
            nullable=True,
        ),
        sa.Column(
            "dietary_preference",
            sa.String(50),
            nullable=True,
        ),
        sa.Column(
            "sleep_schedule",
            sa.String(20),
            nullable=True,
        ),
        sa.Column(
            "cleanliness_level",
            sa.Integer(),
            nullable=True,
        ),
        sa.Column(
            "guest_policy",
            sa.String(20),
            nullable=True,
        ),
        sa.Column(
            "work_pattern",
            sa.String(50),
            nullable=True,
        ),
        sa.Column(
            "additional_notes",
            sa.Text(),
            nullable=True,
        ),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
    )

    # Create indexes
    op.create_index("ix_preferences_user_id", "preferences", ["user_id"])
    op.create_index("ix_preferences_preferred_city", "preferences", ["preferred_city"])


def downgrade() -> None:
    """Drop preferences table."""
    op.drop_index("ix_preferences_preferred_city", table_name="preferences")
    op.drop_index("ix_preferences_user_id", table_name="preferences")
    op.drop_table("preferences")
