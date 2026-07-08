"""
Chat API endpoints.

Handles messaging between matched users.
"""
from typing import Any, List
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status, WebSocket, WebSocketDisconnect, Query
from sqlalchemy import select, or_, and_
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.models.user import User
from app.models.message import Message
from app.models.discovery import Match
from app.api.deps import get_current_user
from app.core.websocket import manager
from app.api import notifications as notifications_api

router = APIRouter(prefix="/chat", tags=["chat"])


@router.get("/matches")
async def get_chat_matches(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    Get all matches that have chat enabled.

    Returns matches where status is 'accepted' (can chat).
    """
    result = await db.execute(
        select(Match).where(
            or_(
                Match.user1_id == current_user.id,
                Match.user2_id == current_user.id
            ),
            Match.status.in_(["accepted", "removed"])  # Include removed — chat history preserved
        ).order_by(Match.matched_at.desc())
    )

    matches = result.scalars().all()

    formatted = []
    for match in matches:
        # Determine the other user
        other_user_id = match.user2_id if match.user1_id == current_user.id else match.user1_id

        # Get other user details
        result = await db.execute(
            select(User).where(User.id == other_user_id)
        )
        other_user = result.scalar_one_or_none()

        if other_user:
            # Get last message
            result = await db.execute(
                select(Message)
                .where(Message.match_id == match.id)
                .order_by(Message.created_at.desc())
                .limit(1)
            )
            last_message = result.scalar_one_or_none()

            # Get unread count
            result = await db.execute(
                select(Message)
                .where(
                    Message.match_id == match.id,
                    Message.sender_id == other_user_id,
                    Message.read_at.is_(None)
                )
            )
            unread_count = len(result.scalars().all())

            formatted.append({
                "match": {
                    "id": match.id,
                    "match_type": match.match_type,
                    "compatibility_score": match.compatibility_score,
                    "is_removed": match.status == "removed"  # Flag for frontend
                },
                "other_user": {
                    "id": other_user.id,
                    "name": other_user.name,
                    "profile_image_url": other_user.profile_image_url
                },
                "last_message": {
                    "content": last_message.content[:50] + "..." if last_message and len(last_message.content) > 50 else last_message.content if last_message else None,
                    "created_at": last_message.created_at.isoformat() if last_message else None,
                    "sender_id": last_message.sender_id if last_message else None
                },
                "unread_count": unread_count
            })

    return {
        "matches": formatted,
        "total": len(formatted)
    }



@router.get("/messages/{match_id}")
async def get_messages(
    match_id: str,
    limit: int = 50,
    offset: int = 0,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    Get message history for a match.

    Returns messages between the current user and their match partner.
    """
    # Verify match exists and user is part of it
    result = await db.execute(
        select(Match).where(
            Match.id == match_id,
            or_(
                Match.user1_id == current_user.id,
                Match.user2_id == current_user.id
            )
        )
    )
    match = result.scalar_one_or_none()

    if not match:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Match not found"
        )

    if match.status != "accepted":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Chat is not available for this match"
        )

    # Get messages
    result = await db.execute(
        select(Message)
        .where(Message.match_id == match_id)
        .order_by(Message.created_at.asc())
        .limit(limit)
        .offset(offset)
    )

    messages = result.scalars().all()

    # Mark messages from other user as read
    other_user_id = match.user2_id if match.user1_id == current_user.id else match.user1_id

    await db.execute(
        select(Message)
        .where(
            Message.match_id == match_id,
            Message.sender_id == other_user_id,
            Message.read_at.is_(None)
        )
    )

    # Update read timestamps
    for message in messages:
        if message.sender_id != current_user.id and message.read_at is None:
            message.read_at = datetime.utcnow()

    await db.commit()

    # Format response
    formatted = []
    for message in messages:
        formatted.append({
            "id": message.id,
            "match_id": message.match_id,
            "sender_id": message.sender_id,
            "content": message.content,
            "created_at": message.created_at.isoformat(),
            "read_at": message.read_at.isoformat() if message.read_at else None,
            "is_mine": message.sender_id == current_user.id
        })

    return {
        "messages": formatted,
        "total": len(formatted),
        "limit": limit,
        "offset": offset
    }


@router.post("/messages")
async def send_message(
    match_id: str,
    content: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    Send a message to a match partner.

    Creates a new message in the specified match.
    """
    if not content or not content.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Message content cannot be empty"
        )

    # Verify match exists and user is part of it
    result = await db.execute(
        select(Match).where(
            Match.id == match_id,
            or_(
                Match.user1_id == current_user.id,
                Match.user2_id == current_user.id
            )
        )
    )
    match = result.scalar_one_or_none()

    if not match:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Match not found"
        )

    if match.status != "accepted":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Chat is not available for this match"
        )

    # Create message
    message = Message(
        match_id=match_id,
        sender_id=current_user.id,
        content=content.strip()
    )

    db.add(message)
    await db.commit()
    await db.refresh(message)

    # Create notification for recipient
    other_user_id = match.user2_id if match.user1_id == current_user.id else match.user1_id
    await notifications_api.notify_new_message(
        db=db,
        match_id=match_id,
        sender_id=current_user.id,
        sender_name=current_user.name,
        recipient_id=other_user_id
    )

    return {
        "message": {
            "id": message.id,
            "match_id": message.match_id,
            "sender_id": message.sender_id,
            "content": message.content,
            "created_at": message.created_at.isoformat(),
            "read_at": None
        }
    }


@router.put("/messages/{message_id}/read")
async def mark_message_read(
    message_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    Mark a message as read.

    Used to update read receipts.
    """
    # Get message
    result = await db.execute(
        select(Message).where(Message.id == message_id)
    )
    message = result.scalar_one_or_none()

    if not message:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Message not found"
        )

    # Verify user is the recipient (not the sender)
    if message.sender_id == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Cannot mark own message as read"
        )

    # Mark as read
    message.read_at = datetime.utcnow()
    await db.commit()

    return {
        "message": "Message marked as read",
        "message_id": message_id,
        "read_at": message.read_at.isoformat()
    }


@router.websocket("/ws/{match_id}")
async def websocket_chat(
    websocket: WebSocket,
    match_id: str,
    token: str = Query(...),
    db: AsyncSession = Depends(get_db)
):
    """
    WebSocket endpoint for real-time chat.

    Connects to a match's chat room for real-time messaging.
    Requires authentication token as query parameter.

    Messages are JSON with type field:
    - message: Chat message
    - typing: Typing indicator
    - read: Read receipt
    """
    from app.core.security import verify_token

    # Verify token and get user
    try:
        payload = verify_token(token)
        user_id = payload.get("sub")
        if not user_id:
            await websocket.close(code=1008, reason="Invalid token")
            return
    except Exception:
        await websocket.close(code=1008, reason="Invalid token")
        return

    # Verify match exists and user is part of it
    result = await db.execute(
        select(Match).where(
            Match.id == match_id,
            or_(
                Match.user1_id == user_id,
                Match.user2_id == user_id
            )
        )
    )
    match = result.scalar_one_or_none()

    if not match or match.status != "accepted":
        await websocket.close(code=1008, reason="Match not found or not accepted")
        return

    # Get user details
    result = await db.execute(
        select(User).where(User.id == user_id)
    )
    current_user = result.scalar_one_or_none()

    if not current_user:
        await websocket.close(code=1008, reason="User not found")
        return

    # Determine the other user
    other_user_id = match.user2_id if match.user1_id == user_id else match.user1_id

    # Connect to WebSocket
    await manager.connect(websocket, match_id, user_id)

    try:
        while True:
            data = await websocket.receive_json()
            message_type = data.get("type")

            if message_type == "message":
                # Handle new message
                content = data.get("content", "").strip()
                if not content:
                    await websocket.send_json({
                        "type": "error",
                        "message": "Message content cannot be empty"
                    })
                    continue

                # Create message in database
                new_message = Message(
                    match_id=match_id,
                    sender_id=user_id,
                    content=content
                )
                db.add(new_message)
                await db.commit()
                await db.refresh(new_message)

                # Broadcast to other user
                await manager.broadcast_to_match(match_id, {
                    "type": "message",
                    "id": new_message.id,
                    "match_id": new_message.match_id,
                    "sender_id": new_message.sender_id,
                    "content": new_message.content,
                    "created_at": new_message.created_at.isoformat(),
                    "read_at": None,
                    "is_mine": False
                }, exclude_user=user_id)

                # Confirm to sender
                await websocket.send_json({
                    "type": "message_sent",
                    "id": new_message.id,
                    "match_id": new_message.match_id,
                    "sender_id": new_message.sender_id,
                    "content": new_message.content,
                    "created_at": new_message.created_at.isoformat(),
                    "read_at": None,
                    "is_mine": True
                })

            elif message_type == "typing":
                # Handle typing indicator
                is_typing = data.get("is_typing", False)
                await manager.set_typing(match_id, user_id, is_typing)

            elif message_type == "read":
                # Handle read receipt
                message_id_to_mark = data.get("message_id")
                if message_id_to_mark:
                    # Mark message as read in database
                    result = await db.execute(
                        select(Message).where(
                            Message.id == message_id_to_mark,
                            Message.match_id == match_id,
                            Message.sender_id == other_user_id
                        )
                    )
                    message = result.scalar_one_or_none()

                    if message:
                        message.read_at = datetime.utcnow()
                        await db.commit()

                        # Notify sender that message was read
                        await manager.send_to_user(other_user_id, {
                            "type": "message_read",
                            "message_id": message_id_to_mark,
                            "read_at": message.read_at.isoformat()
                        })

            elif message_type == "ping":
                # Keep-alive ping
                await websocket.send_json({"type": "pong"})

            else:
                await websocket.send_json({
                    "type": "error",
                    "message": f"Unknown message type: {message_type}"
                })

    except WebSocketDisconnect:
        # Handle disconnect
        await manager.disconnect(websocket, match_id, user_id)
    except Exception as e:
        # Handle other errors
        try:
            await manager.disconnect(websocket, match_id, user_id)
        except:
            pass
