"""
Safety database models.

Handles user safety features:
- Report: Reports for inappropriate behavior/policy violations
- Block: Blocking users from appearing in search/discovery
"""
from datetime import datetime
from typing import Optional
from uuid import uuid4

from sqlalchemy import String, Text, DateTime, ForeignKey, Integer
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base, TimestampMixin


class Report(Base, TimestampMixin):
    """
    Report model for user safety.

    Allows users to report other users for:
    - Inappropriate behavior
    - Policy violations
    - Safety concerns
    """

    __tablename__ = "reports"

    id: Mapped[str] = mapped_column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid4())
    )

    # The user who filed the report
    reporter_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    # The user being reported
    reported_user_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    # The match where the issue occurred (optional)
    match_id: Mapped[Optional[str]] = mapped_column(
        String(36),
        ForeignKey("matches.id", ondelete="SET NULL"),
        nullable=True,
        index=True
    )

    # Report category/reason
    reason: Mapped[str] = mapped_column(
        String(50),
        nullable=False
    )  # 'harassment', 'inappropriate_behavior', 'fake_profile', 'scam', 'other'

    # Additional details
    description: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True
    )

    # Report status
    status: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        default="pending"
    )  # 'pending', 'under_review', 'resolved', 'dismissed'

    # Admin notes (for resolved reports)
    admin_notes: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True
    )

    # When report was resolved
    resolved_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True
    )

    # Admin user who resolved
    resolved_by: Mapped[Optional[str]] = mapped_column(
        String(36),
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True
    )

    def __repr__(self) -> str:
        return f"<Report(id={self.id}, reporter={self.reporter_id}, reported={self.reported_user_id}, reason={self.reason})>"


class Block(Base, TimestampMixin):
    """
    Block model for user safety.

    Allows users to block other users from:
    - Appearing in search/discovery results
    - Sending connection requests
    - Sending messages
    """

    __tablename__ = "blocks"

    id: Mapped[str] = mapped_column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid4())
    )

    # The user who initiated the block
    blocker_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    # The user being blocked
    blocked_user_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    # Reason for blocking (optional)
    reason: Mapped[Optional[str]] = mapped_column(
        String(50),
        nullable=True
    )  # 'harassment', 'inappropriate', 'not_interested', 'spam', 'other'

    def __repr__(self) -> str:
        return f"<Block(id={self.id}, blocker={self.blocker_id}, blocked={self.blocked_user_id})>"
