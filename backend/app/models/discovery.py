"""
Discovery database models.

Handles user interactions during the discovery phase:
- DiscoveryAction: Tracks individual actions (connect, shortlist, pass, super-match)
- Match: Represents confirmed matches between users
"""
from datetime import datetime
from typing import Optional
from uuid import uuid4

from sqlalchemy import String, Integer, DateTime, ForeignKey, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, TimestampMixin


class DiscoveryAction(Base, TimestampMixin):
    """
    Discovery action model.

    Tracks actions taken by users during discovery:
    - connect: Express interest in a user
    - shortlist: Save for later consideration
    - pass: Hide from future discovery
    - super_match: Strong interest signal

    Each user can only perform one action per target user.
    """

    __tablename__ = "discovery_actions"

    id: Mapped[str] = mapped_column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid4())
    )

    # The user who performed the action
    actor_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    # The user who received the action
    target_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    # Action type
    action_type: Mapped[str] = mapped_column(
        String(20),
        nullable=False
    )  # 'connect', 'shortlist', 'pass', 'super_match'

    # When the action was performed (for time-based sorting)
    action_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=datetime.utcnow,
        nullable=False
    )

    # Unique constraint: one action per actor-target pair
    __table_args__ = (
        UniqueConstraint('actor_id', 'target_id', name='uq_actor_target'),
    )

    def __repr__(self) -> str:
        return f"<DiscoveryAction(id={self.id}, actor={self.actor_id}, target={self.target_id}, type={self.action_type})>"


class Match(Base, TimestampMixin):
    """
    Match model.

    Represents a confirmed match between two users.
    Created when:
    - Both users connect with each other (mutual_connect)
    - One user sends a super_match and it's accepted
    - One user requests a chat and it's accepted
    """

    __tablename__ = "matches"

    id: Mapped[str] = mapped_column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid4())
    )

    # The two users in the match
    user1_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    user2_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    # Compatibility score from matching algorithm
    compatibility_score: Mapped[Optional[int]] = mapped_column(
        Integer,
        nullable=True
    )  # 0-100

    # Match type
    match_type: Mapped[str] = mapped_column(
        String(30),
        nullable=False
    )  # 'mutual_connect', 'super_match', 'chat_request'

    # Match status
    status: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        default="pending"
    )  # 'pending', 'accepted', 'declined', 'blocked'

    # When the match was created
    matched_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=datetime.utcnow,
        nullable=False
    )

    # When the match was accepted/declined
    responded_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True
    )

    # Who responded (user1 or user2)
    responded_by: Mapped[Optional[str]] = mapped_column(
        String(36),
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True
    )

    def __repr__(self) -> str:
        return f"<Match(id={self.id}, user1={self.user1_id}, user2={self.user2_id}, type={self.match_type}, status={self.status})>"
