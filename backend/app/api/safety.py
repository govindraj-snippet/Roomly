"""
Safety API endpoints.

Handles user safety features:
- Report: File reports against other users
- Block: Block users from appearing in search/discovery
"""
from typing import Any, List, Optional
from datetime import datetime
from pydantic import BaseModel
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy import select, or_, and_
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.models.user import User
from app.models.safety import Report, Block
from app.models.discovery import Match
from app.api.deps import get_current_user

router = APIRouter(prefix="/safety", tags=["safety"])


# Pydantic schemas
class ReportResponse(BaseModel):
    """Response for report creation."""
    message: str
    report: dict


class BlockResponse(BaseModel):
    """Response for block creation."""
    message: str
    block: dict


# ============================================================================
# REPORT ENDPOINTS
# ============================================================================

@router.post("/reports")
async def create_report(
    reported_user_id: str,
    reason: str,
    description: Optional[str] = None,
    match_id: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    File a report against another user.

    Valid reasons:
    - harassment: Unwanted aggressive behavior
    - inappropriate_behavior: Inappropriate messages or actions
    - fake_profile: Suspected fake profile
    - scam: Suspected scam or fraud
    - other: Other reasons (provide description)

    Requires the reported user to exist and not be yourself.
    """
    if reported_user_id == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot report yourself"
        )

    # Validate reason
    valid_reasons = ['harassment', 'inappropriate_behavior', 'fake_profile', 'scam', 'other']
    if reason not in valid_reasons:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid reason. Must be one of: {', '.join(valid_reasons)}"
        )

    # Check if target user exists
    result = await db.execute(
        select(User).where(User.id == reported_user_id)
    )
    target_user = result.scalar_one_or_none()

    if not target_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    # If match_id provided, verify it exists
    if match_id:
        result = await db.execute(
            select(Match).where(Match.id == match_id)
        )
        match = result.scalar_one_or_none()
        if not match:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Match not found"
            )

    # Check for duplicate report
    result = await db.execute(
        select(Report).where(
            Report.reporter_id == current_user.id,
            Report.reported_user_id == reported_user_id,
            Report.status == "pending"
        )
    )
    existing_report = result.scalar_one_or_none()

    if existing_report:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You already have a pending report for this user"
        )

    # Create report
    new_report = Report(
        reporter_id=current_user.id,
        reported_user_id=reported_user_id,
        match_id=match_id,
        reason=reason,
        description=description
    )

    db.add(new_report)
    await db.commit()
    await db.refresh(new_report)

    return {
        "message": "Report submitted successfully. We'll review it shortly.",
        "report": {
            "id": new_report.id,
            "reported_user_id": new_report.reported_user_id,
            "reason": new_report.reason,
            "status": new_report.status
        }
    }


@router.get("/reports/me")
async def get_my_reports(
    status: Optional[str] = Query(None, description="Filter by status"),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    Get all reports filed by the current user.

    Returns a list of reports with details about the users you've reported.
    """
    query = select(Report, User).join(
        User, Report.reported_user_id == User.id
    ).where(
        Report.reporter_id == current_user.id
    )

    if status:
        query = query.where(Report.status == status)

    query = query.order_by(Report.created_at.desc())

    result = await db.execute(query)
    reports = result.all()

    formatted = []
    for report, reported_user in reports:
        formatted.append({
            "id": report.id,
            "reported_user": {
                "id": reported_user.id,
                "name": reported_user.name
            },
            "reason": report.reason,
            "description": report.description,
            "status": report.status,
            "created_at": report.created_at.isoformat(),
            "resolved_at": report.resolved_at.isoformat() if report.resolved_at else None
        })

    return {
        "reports": formatted,
        "total": len(formatted)
    }


# ============================================================================
# BLOCK ENDPOINTS
# ============================================================================

@router.post("/blocks")
async def block_user(
    blocked_user_id: str,
    reason: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    Block a user.

    Blocked users will:
    - Not appear in your search/discovery results
    - Not be able to send you connection requests
    - Not be able to message you

    Valid reasons:
    - harassment
    - inappropriate
    - not_interested
    - spam
    - other
    """
    if blocked_user_id == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot block yourself"
        )

    # Check if target user exists
    result = await db.execute(
        select(User).where(User.id == blocked_user_id)
    )
    target_user = result.scalar_one_or_none()

    if not target_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    # Validate reason if provided
    if reason:
        valid_reasons = ['harassment', 'inappropriate', 'not_interested', 'spam', 'other']
        if reason not in valid_reasons:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid reason. Must be one of: {', '.join(valid_reasons)}"
            )

    # Check if already blocked
    result = await db.execute(
        select(Block).where(
            Block.blocker_id == current_user.id,
            Block.blocked_user_id == blocked_user_id
        )
    )
    existing_block = result.scalar_one_or_none()

    if existing_block:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User is already blocked"
        )

    # Create block
    new_block = Block(
        blocker_id=current_user.id,
        blocked_user_id=blocked_user_id,
        reason=reason
    )

    db.add(new_block)
    await db.commit()
    await db.refresh(new_block)

    return {
        "message": "User blocked successfully",
        "block": {
            "id": new_block.id,
            "blocked_user_id": new_block.blocked_user_id,
            "blocked_user_name": target_user.name
        }
    }


@router.get("/blocks/me")
async def get_my_blocks(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    Get all users blocked by the current user.
    """
    result = await db.execute(
        select(Block, User)
        .join(User, Block.blocked_user_id == User.id)
        .where(
            Block.blocker_id == current_user.id
        )
        .order_by(Block.created_at.desc())
    )

    blocks = result.all()

    formatted = []
    for block, blocked_user in blocks:
        formatted.append({
            "id": block.id,
            "blocked_user": {
                "id": blocked_user.id,
                "name": blocked_user.name,
                "bio": blocked_user.bio,
                "profile_image_url": blocked_user.profile_image_url
            },
            "reason": block.reason,
            "created_at": block.created_at.isoformat()
        })

    return {
        "blocks": formatted,
        "total": len(formatted)
    }


@router.delete("/blocks/{block_id}")
async def unblock_user(
    block_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    Unblock a user.

    Removes the block, allowing the user to appear in search/discovery again.
    """
    # Get block
    result = await db.execute(
        select(Block).where(
            Block.id == block_id,
            Block.blocker_id == current_user.id
        )
    )
    block = result.scalar_one_or_none()

    if not block:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Block not found"
        )

    # Store blocked user info for response
    blocked_user_id = block.blocked_user_id

    # Delete block
    await db.delete(block)
    await db.commit()

    return {
        "message": "User unblocked successfully",
        "blocked_user_id": blocked_user_id
    }


# ============================================================================
# UTILITY ENDPOINTS
# ============================================================================

@router.get("/blocked-users")
async def get_blocked_user_ids(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """
    Get list of blocked user IDs.

    Internal endpoint used to filter blocked users from search/discovery.
    """
    result = await db.execute(
        select(Block.blocked_user_id).where(
            Block.blocker_id == current_user.id
        )
    )

    blocked_ids = [row[0] for row in result.all()]

    return {
        "blocked_user_ids": blocked_ids
    }


@router.get("/report-reasons")
async def get_report_reasons() -> Any:
    """Get available report reasons."""
    return {
        "reasons": [
            {
                "value": "harassment",
                "label": "Harassment",
                "description": "Unwanted aggressive or hostile behavior"
            },
            {
                "value": "inappropriate_behavior",
                "label": "Inappropriate Behavior",
                "description": "Inappropriate messages, photos, or actions"
            },
            {
                "value": "fake_profile",
                "label": "Fake Profile",
                "description": "Suspected fake or misleading profile"
            },
            {
                "value": "scam",
                "label": "Scam",
                "description": "Suspected scam or fraudulent activity"
            },
            {
                "value": "other",
                "label": "Other",
                "description": "Other issues not listed above"
            }
        ]
    }


@router.get("/block-reasons")
async def get_block_reasons() -> Any:
    """Get available block reasons."""
    return {
        "reasons": [
            {
                "value": "harassment",
                "label": "Harassment"
            },
            {
                "value": "inappropriate",
                "label": "Inappropriate Behavior"
            },
            {
                "value": "not_interested",
                "label": "Not Interested"
            },
            {
                "value": "spam",
                "label": "Spam"
            },
            {
                "value": "other",
                "label": "Other"
            }
        ]
    }
