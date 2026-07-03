"""
Discovery API endpoints.

Handles user interactions during the discovery phase:
- Connect, Shortlist, Pass, Super-match actions
- Match management and status updates
"""
from typing import Any, List, Optional
from datetime import datetime
from pydantic import BaseModel
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy import select, or_, and_
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.models.user import User
from app.models.discovery import DiscoveryAction, Match
from app.models.preference import Preference
from app.api.deps import get_current_user
from app.services.matching_service import MatchingService
from app.api import notifications as notifications_api

router = APIRouter(prefix="/discovery", tags=["discovery"])


# Pydantic schemas for request/response
class ActionResponse(BaseModel):
    """Response for action creation."""
    message: str
    action: dict
    match_created: Optional[dict] = None


class MatchResponse(BaseModel):
    """Response for match details."""
    id: str
    user1_id: str
    user2_id: str
    compatibility_score: Optional[int]
    match_type: str
    status: str
    matched_at: datetime
    is_mutual: bool


@router.post("/connect")
async def connect_user(
    target_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    Connect with a user.

    If the target user has also connected with you, a mutual match is created.
    """
    if target_id == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot connect with yourself"
        )

    # Check if target user exists
    result = await db.execute(
        select(User).where(User.id == target_id)
    )
    target_user = result.scalar_one_or_none()

    if not target_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    # Check if action already exists
    result = await db.execute(
        select(DiscoveryAction).where(
            DiscoveryAction.actor_id == current_user.id,
            DiscoveryAction.target_id == target_id
        )
    )
    existing_action = result.scalar_one_or_none()

    if existing_action:
        # Update existing action to connect
        existing_action.action_type = "connect"
        existing_action.action_at = datetime.utcnow()
    else:
        # Create new connect action
        new_action = DiscoveryAction(
            actor_id=current_user.id,
            target_id=target_id,
            action_type="connect"
        )
        db.add(new_action)

    await db.commit()

    # Check if target also connected (mutual match)
    result = await db.execute(
        select(DiscoveryAction).where(
            DiscoveryAction.actor_id == target_id,
            DiscoveryAction.target_id == current_user.id,
            DiscoveryAction.action_type == "connect"
        )
    )
    mutual_action = result.scalar_one_or_none()

    match_created = None

    if mutual_action:
        # Check if match already exists
        result = await db.execute(
            select(Match).where(
                or_(
                    and_(Match.user1_id == current_user.id, Match.user2_id == target_id),
                    and_(Match.user1_id == target_id, Match.user2_id == current_user.id)
                )
            )
        )
        existing_match = result.scalar_one_or_none()

        if not existing_match:
            # Calculate compatibility score
            result = await db.execute(
                select(Preference).where(Preference.user_id == current_user.id)
            )
            my_pref = result.scalar_one_or_none()

            result = await db.execute(
                select(Preference).where(Preference.user_id == target_id)
            )
            their_pref = result.scalar_one_or_none()

            compatibility = 0
            if my_pref and their_pref:
                result = MatchingService.calculate_compatibility_score(
                    my_pref, current_user, their_pref, target_user
                )
                compatibility = result.score

            # Create mutual match
            new_match = Match(
                user1_id=current_user.id,
                user2_id=target_id,
                compatibility_score=compatibility,
                match_type="mutual_connect",
                status="accepted"  # Auto-accept mutual connects
            )
            db.add(new_match)
            await db.commit()
            await db.refresh(new_match)

            # Create notifications for both users
            await notifications_api.notify_new_match(
                db=db,
                user1_id=current_user.id,
                user2_id=target_id,
                match_id=new_match.id,
                user1_name=current_user.name,
                user2_name=target_user.name
            )

            match_created = {
                "id": new_match.id,
                "match_type": new_match.match_type,
                "status": new_match.status,
                "compatibility_score": new_match.compatibility_score
            }

    return {
        "message": "Connection sent",
        "action": {
            "type": "connect",
            "target_id": target_id,
            "target_name": target_user.name
        },
        "match_created": match_created
    }


@router.post("/shortlist")
async def shortlist_user(
    target_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    Shortlist a user for later consideration.
    """
    if target_id == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot shortlist yourself"
        )

    # Check if target user exists
    result = await db.execute(
        select(User).where(User.id == target_id)
    )
    target_user = result.scalar_one_or_none()

    if not target_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    # Check if action already exists
    result = await db.execute(
        select(DiscoveryAction).where(
            DiscoveryAction.actor_id == current_user.id,
            DiscoveryAction.target_id == target_id
        )
    )
    existing_action = result.scalar_one_or_none()

    if existing_action:
        # Update existing action to shortlist
        existing_action.action_type = "shortlist"
        existing_action.action_at = datetime.utcnow()
    else:
        # Create new shortlist action
        new_action = DiscoveryAction(
            actor_id=current_user.id,
            target_id=target_id,
            action_type="shortlist"
        )
        db.add(new_action)

    await db.commit()

    return {
        "message": "User shortlisted",
        "action": {
            "type": "shortlist",
            "target_id": target_id,
            "target_name": target_user.name
        }
    }


@router.post("/pass")
async def pass_user(
    target_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    Pass on a user (hide from future discovery).
    """
    if target_id == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot pass on yourself"
        )

    # Check if target user exists
    result = await db.execute(
        select(User).where(User.id == target_id)
    )
    target_user = result.scalar_one_or_none()

    if not target_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    # Check if action already exists
    result = await db.execute(
        select(DiscoveryAction).where(
            DiscoveryAction.actor_id == current_user.id,
            DiscoveryAction.target_id == target_id
        )
    )
    existing_action = result.scalar_one_or_none()

    if existing_action:
        # Update existing action to pass
        existing_action.action_type = "pass"
        existing_action.action_at = datetime.utcnow()
    else:
        # Create new pass action
        new_action = DiscoveryAction(
            actor_id=current_user.id,
            target_id=target_id,
            action_type="pass"
        )
        db.add(new_action)

    await db.commit()

    return {
        "message": "User passed - won't be shown again",
        "action": {
            "type": "pass",
            "target_id": target_id,
            "target_name": target_user.name
        }
    }


@router.post("/super-match")
async def super_match_user(
    target_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    Send a super match (strong interest signal).

    Creates a match that the other user can accept or decline.
    """
    if target_id == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot super match yourself"
        )

    # Check if target user exists
    result = await db.execute(
        select(User).where(User.id == target_id)
    )
    target_user = result.scalar_one_or_none()

    if not target_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    # Check if match already exists
    result = await db.execute(
        select(Match).where(
            or_(
                and_(Match.user1_id == current_user.id, Match.user2_id == target_id),
                and_(Match.user1_id == target_id, Match.user2_id == current_user.id)
            )
        )
    )
    existing_match = result.scalar_one_or_none()

    if existing_match:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Match already exists with this user"
        )

    # Calculate compatibility score
    result = await db.execute(
        select(Preference).where(Preference.user_id == current_user.id)
    )
    my_pref = result.scalar_one_or_none()

    result = await db.execute(
        select(Preference).where(Preference.user_id == target_id)
    )
    their_pref = result.scalar_one_or_none()

    compatibility = 0
    if my_pref and their_pref:
        result = MatchingService.calculate_compatibility_score(
            my_pref, current_user, their_pref, target_user
        )
        compatibility = result.score

    # Create super match
    new_match = Match(
        user1_id=current_user.id,
        user2_id=target_id,
        compatibility_score=compatibility,
        match_type="super_match",
        status="pending"
    )
    db.add(new_match)

    # Also create a discovery action
    new_action = DiscoveryAction(
        actor_id=current_user.id,
        target_id=target_id,
        action_type="super_match"
    )
    db.add(new_action)

    await db.commit()
    await db.refresh(new_match)

    return {
        "message": "Super match sent - waiting for response",
        "match": {
            "id": new_match.id,
            "match_type": new_match.match_type,
            "status": new_match.status,
            "compatibility_score": new_match.compatibility_score,
            "target_name": target_user.name
        }
    }


@router.post("/request-chat")
async def request_chat(
    target_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    Send a one-time chat request to a user.

    Creates a match that the other user can accept or decline.
    This is for reaching out to someone you're interested in chatting with.
    """
    if target_id == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot request chat with yourself"
        )

    # Check if target user exists
    result = await db.execute(
        select(User).where(User.id == target_id)
    )
    target_user = result.scalar_one_or_none()

    if not target_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    # Check if match already exists
    result = await db.execute(
        select(Match).where(
            or_(
                and_(Match.user1_id == current_user.id, Match.user2_id == target_id),
                and_(Match.user1_id == target_id, Match.user2_id == current_user.id)
            )
        )
    )
    existing_match = result.scalar_one_or_none()

    if existing_match:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Match already exists with this user"
        )

    # Calculate compatibility score
    result = await db.execute(
        select(Preference).where(Preference.user_id == current_user.id)
    )
    my_pref = result.scalar_one_or_none()

    result = await db.execute(
        select(Preference).where(Preference.user_id == target_id)
    )
    their_pref = result.scalar_one_or_none()

    compatibility = 0
    if my_pref and their_pref:
        result = MatchingService.calculate_compatibility_score(
            my_pref, current_user, their_pref, target_user
        )
        compatibility = result.score

    # Create chat request match
    new_match = Match(
        user1_id=current_user.id,
        user2_id=target_id,
        compatibility_score=compatibility,
        match_type="chat_request",
        status="pending"
    )
    db.add(new_match)

    # Also create a discovery action
    new_action = DiscoveryAction(
        actor_id=current_user.id,
        target_id=target_id,
        action_type="connect"
    )
    db.add(new_action)

    await db.commit()
    await db.refresh(new_match)

    return {
        "message": "Chat request sent - waiting for response",
        "match": {
            "id": new_match.id,
            "match_type": new_match.match_type,
            "status": new_match.status,
            "compatibility_score": new_match.compatibility_score,
            "target_name": target_user.name
        }
    }


@router.get("/my-shortlists")
async def get_my_shortlists(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    Get all users you've shortlisted.
    """
    result = await db.execute(
        select(DiscoveryAction, User)
        .join(User, DiscoveryAction.target_id == User.id)
        .where(
            DiscoveryAction.actor_id == current_user.id,
            DiscoveryAction.action_type == "shortlist"
        )
        .order_by(DiscoveryAction.action_at.desc())
    )

    shortlists = result.all()

    formatted = []
    for action, user in shortlists:
        formatted.append({
            "user": {
                "id": user.id,
                "name": user.name,
                "bio": user.bio,
                "profile_image_url": user.profile_image_url
            },
            "shortlisted_at": action.action_at.isoformat()
        })

    return {
        "shortlists": formatted,
        "total": len(formatted)
    }


@router.get("/my-connections")
async def get_my_connections(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    Get all your matches/connections.
    """
    result = await db.execute(
        select(Match).where(
            or_(
                Match.user1_id == current_user.id,
                Match.user2_id == current_user.id
            ),
            Match.status == "accepted"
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
            formatted.append({
                "match": {
                    "id": match.id,
                    "match_type": match.match_type,
                    "status": match.status,
                    "compatibility_score": match.compatibility_score,
                    "matched_at": match.matched_at.isoformat()
                },
                "user": {
                    "id": other_user.id,
                    "name": other_user.name,
                    "bio": other_user.bio,
                    "profile_image_url": other_user.profile_image_url
                }
            })

    return {
        "connections": formatted,
        "total": len(formatted)
    }


@router.put("/matches/{match_id}")
async def respond_to_match(
    match_id: str,
    action: str,  # 'accept' or 'decline'
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    Accept or decline a pending match.
    """
    if action not in ['accept', 'decline']:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Action must be 'accept' or 'decline'"
        )

    # Get match
    result = await db.execute(
        select(Match).where(Match.id == match_id)
    )
    match = result.scalar_one_or_none()

    if not match:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Match not found"
        )

    # Verify user is part of this match
    if match.user1_id != current_user.id and match.user2_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not part of this match"
        )

    # Check if match is still pending
    if match.status != "pending":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Match is already {match.status}"
        )

    # Update match status
    match.status = action + "ed"  # 'accepted' or 'declined'
    match.responded_at = datetime.utcnow()
    match.responded_by = current_user.id

    await db.commit()

    return {
        "message": f"Match {action}ed",
        "match": {
            "id": match.id,
            "status": match.status
        }
    }


@router.get("/incoming-requests")
async def get_incoming_requests(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    Get incoming connection requests.

    Returns users who have sent you a connect or super-match action,
    but haven't been responded to yet.
    """
    # Get all connect actions where current_user is the target
    result = await db.execute(
        select(DiscoveryAction, User)
        .join(User, User.id == DiscoveryAction.actor_id)
        .where(
            DiscoveryAction.target_id == current_user.id,
            DiscoveryAction.action_type.in_(['connect', 'super_match'])
        )
        .order_by(DiscoveryAction.action_at.desc())
    )

    requests = result.all()

    formatted = []
    for action, actor in requests:
        # Check if we've already responded with an action
        result = await db.execute(
            select(DiscoveryAction).where(
                DiscoveryAction.actor_id == current_user.id,
                DiscoveryAction.target_id == actor.id
            )
        )
        my_response = result.scalar_one_or_none()

        # Only show if we haven't responded yet
        if not my_response:
            formatted.append({
                "user": {
                    "id": actor.id,
                    "name": actor.name,
                    "bio": actor.bio,
                    "profile_image_url": actor.profile_image_url,
                    "is_verified": actor.is_verified
                },
                "action": {
                    "type": action.action_type,
                    "sent_at": action.action_at.isoformat()
                }
            })

    return {
        "requests": formatted,
        "total": len(formatted)
    }
