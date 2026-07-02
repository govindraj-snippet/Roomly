"""
Notification database model.

Handles in-app notifications for users:
- New match notifications
- New message notifications
- Connection requests
- System notifications
"""
from datetime import datetime
from typing import Optional
from uuid import uuid4

from sqlalchemy import String, Text, DateTime, ForeignKey, JSON
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base, TimestampMixin


class Notification(Base, TimestampMixin):
    """
    In-app notification model.

    Stores notifications for users about various events:
    - New matches
    - New messages
    - Connection requests
    - System announcements
    """

    __tablename__ = "notifications"

    id: Mapped[str] = mapped_column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid4())
    )

    # The user receiving the notification
    user_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    # Notification type
    type: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
        index=True
    )  # 'new_match', 'new_message', 'connection_request', 'system'

    # Notification title
    title: Mapped[str] = mapped_column(
        String(200),
        nullable=False
    )

    # Notification message/body
    body: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True
    )

    # Related entity IDs (for quick lookup)
    related_user_id: Mapped[Optional[str]] = mapped_column(
        String(36),
        nullable=True,
        index=True
    )  # User who triggered the notification

    related_match_id: Mapped[Optional[str]] = mapped_column(
        String(36),
        nullable=True,
        index=True
    )  # Related match (if any)

    # Additional data (JSON)
    data: Mapped[Optional[dict]] = mapped_column(
        JSON,
        nullable=True
    )

    # Read status
    is_read: Mapped[bool] = mapped_column(
        # Using Integer since SQLAlchemy doesn't have Boolean type for SQLite
        # In production DB, this would be BOOLEAN
        nullable=False,
        default=False
    )

    # When notification was read
    read_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True
    )

    # Action URL (where to navigate when clicked)
    action_url: Mapped[Optional[str]] = mapped_column(
        String(500),
        nullable=True
    )

    def __repr__(self) -> str:
        return f"<Notification(id={self.id}, user_id={self.user_id}, type={self.type}, read={self.is_read})>"
