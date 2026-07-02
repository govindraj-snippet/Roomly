"""Add email verification and OAuth fields to users table

Revision ID: 003
Revises: 002
Create Date: 2025-07-02

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = "003"
down_revision: Union[str, None] = "002"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Add email verification and OAuth fields to users table."""

    # Email verification fields
    op.add_column("users", sa.Column(
        "verification_token",
        sa.String(255),
        nullable=True
    ))
    op.add_column("users", sa.Column(
        "verification_token_expires",
        sa.DateTime(timezone=True),
        nullable=True
    ))
    op.add_column("users", sa.Column(
        "verified_at",
        sa.DateTime(timezone=True),
        nullable=True
    ))

    # OAuth fields
    op.add_column("users", sa.Column(
        "oauth_provider",
        sa.String(50),
        nullable=True
    ))
    op.add_column("users", sa.Column(
        "oauth_id",
        sa.String(255),
        nullable=True
    ))

    # Create index for OAuth ID
    op.create_index("ix_users_oauth_id", "users", ["oauth_id"])


def downgrade() -> None:
    """Remove email verification and OAuth fields from users table."""
    op.drop_index("ix_users_oauth_id", table_name="users")
    op.drop_column("users", "oauth_id")
    op.drop_column("users", "oauth_provider")
    op.drop_column("users", "verified_at")
    op.drop_column("users", "verification_token_expires")
    op.drop_column("users", "verification_token")
