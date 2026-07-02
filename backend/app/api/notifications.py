"""
Notification API endpoints.

Handles in-app notifications for users:
- Get notifications
- Mark as read
- Mark all as read
- Create notifications (internal)
"""
from typing import Any, List, Optional
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy import select, and_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.db.session import get_db
from app.models.user import User
from app.models.notification import Notification
from app.api.deps import get_current_user

router = APIRouter(prefix="/notifications", tags=["notifications"])


@router.get("")
async def get_notifications(
    unread_only: bool = Query(False, description="Get only unread notifications"),
    limit: int = Query(20, ge=1, le=50, description="Number of results"),
    offset: int = Query(0, ge=0, description="Pagination offset"),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    Get notifications for the current user.

    Returns paginated list of notifications, newest first.
    """
    query = select(Notification).where(
        Notification.user_id == current_user.id
    )

    if unread_only:
        query = query.where(Notification.is_read == False)

    query = query.order_by(Notification.created_at.desc())
    query = query.limit(limit).offset(offset)

    result = await db.execute(query)
    notifications = result.scalars().all()

    # Get unread count
    count_result = await db.execute(
        select(Notification).where(
            Notification.user_id == current_user.id,
            Notification.is_read == False
        )
    )
    unread_count = len(count_result.scalars().all())

    formatted = []
    for notification in notifications:
        formatted.append({
            "id": notification.id,
            "type": notification.type,
            "title": notification.title,
            "body": notification.body,
            "is_read": notification.is_read,
            "read_at": notification.read_at.isoformat() if notification.read_at else None,
            "created_at": notification.created_at.isoformat(),
            "action_url": notification.action_url,
            "related_user_id": notification.related_user_id,
            "related_match_id": notification.related_match_id,
            "data": notification.data
        })

    return {
        "notifications": formatted,
        "total": len(formatted),
        "unread_count": unread_count,
        "limit": limit,
        "offset": offset
    }


@router.get("/unread-count")
async def get_unread_count(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    Get the count of unread notifications.
    """
    result = await db.execute(
        select(Notification).where(
            Notification.user_id == current_user.id,
            Notification.is_read == False
        )
    )
    notifications = result.scalars().all()

    return {
        "unread_count": len(notifications)
    }


@router.put("/{notification_id}/read")
async def mark_notification_read(
    notification_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    Mark a specific notification as read.
    """
    # Get notification
    result = await db.execute(
        select(Notification).where(
            Notification.id == notification_id,
            Notification.user_id == current_user.id
        )
    )
    notification = result.scalar_one_or_none()

    if not notification:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notification not found"
        )

    # Mark as read if not already read
    if not notification.is_read:
        notification.is_read = True
        notification.read_at = datetime.utcnow()
        await db.commit()

    return {
        "message": "Notification marked as read",
        "notification_id": notification_id
    }


@router.post("/mark-all-read")
async def mark_all_read(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    Mark all notifications as read for the current user.
    """
    # Get all unread notifications
    result = await db.execute(
        select(Notification).where(
            Notification.user_id == current_user.id,
            Notification.is_read == False
        )
    )
    notifications = result.scalars().all()

    # Mark all as read
    for notification in notifications:
        notification.is_read = True
        notification.read_at = datetime.utcnow()

    await db.commit()

    return {
        "message": f"Marked {len(notifications)} notifications as read"
    }


@router.delete("/{notification_id}")
async def delete_notification(
    notification_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    Delete a notification.
    """
    # Get notification
    result = await db.execute(
        select(Notification).where(
            Notification.id == notification_id,
            Notification.user_id == current_user.id
        )
    )
    notification = result.scalar_one_or_none()

    if not notification:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notification not found"
        )

    # Delete notification
    await db.delete(notification)
    await db.commit()

    return {
        "message": "Notification deleted"
    }


# ============================================================================
# INTERNAL ENDPOINTS (called by other services)
# ============================================================================

async def create_notification(
    db: AsyncSession,
    user_id: str,
    type: str,
    title: str,
    body: Optional[str] = None,
    related_user_id: Optional[str] = None,
    related_match_id: Optional[str] = None,
    action_url: Optional[str] = None,
    data: Optional[dict] = None
) -> Notification:
    """
    Internal function to create a notification.

    Called by other services when notification-worthy events occur.
    """
    notification = Notification(
        user_id=user_id,
        type=type,
        title=title,
        body=body,
        related_user_id=related_user_id,
        related_match_id=related_match_id,
        action_url=action_url,
        data=data,
        is_read=False
    )

    db.add(notification)
    await db.commit()
    await db.refresh(notification)

    return notification


async def notify_new_match(
    db: AsyncSession,
    user1_id: str,
    user2_id: str,
    match_id: str,
    user1_name: str,
    user2_name: str
) -> None:
    """
    Create notifications for both users when a new match is created.
    """
    # Notify user1
    await create_notification(
        db=db,
        user_id=user1_id,
        type="new_match",
        title=f"New match with {user2_name}!",
        body=f"You and {user2_name} both connected with each other.",
        related_user_id=user2_id,
        related_match_id=match_id,
        action_url=f"/chats/{match_id}",
        data={"match_type": "mutual_connect"}
    )

    # Notify user2
    await create_notification(
        db=db,
        user_id=user2_id,
        type="new_match",
        title=f"New match with {user1_name}!",
        body=f"You and {user1_name} both connected with each other.",
        related_user_id=user1_id,
        related_match_id=match_id,
        action_url=f"/chats/{match_id}",
        data={"match_type": "mutual_connect"}
    )


async def notify_new_message(
    db: AsyncSession,
    match_id: str,
    sender_id: str,
    sender_name: str,
    recipient_id: str
) -> None:
    """
    Create notification for recipient when a new message is received.
    """
    await create_notification(
        db=db,
        user_id=recipient_id,
        type="new_message",
        title=f"New message from {sender_name}",
        body=f"{sender_name} sent you a message.",
        related_user_id=sender_id,
        related_match_id=match_id,
        action_url=f"/chats/{match_id}"
    )


async def notify_connection_request(
    db: AsyncSession,
    requester_id: str,
    requester_name: str,
    target_id: str
) -> None:
    """
    Create notification when someone sends a connection request.
    """
    await create_notification(
        db=db,
        user_id=target_id,
        type="connection_request",
        title=f"{requester_name} wants to connect",
        body=f"{requester_name} sent you a connection request.",
        related_user_id=requester_id,
        action_url="/connections/requests"
    )
