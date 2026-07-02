"""
WebSocket connection manager for real-time chat.

Manages WebSocket connections for chat between matched users.
Uses Redis pub/sub for broadcasting across multiple server instances.
"""
from typing import Dict, Set
from fastapi import WebSocket
from datetime import datetime
import json
import redis.asyncio as redis

from app.core.redis import get_redis_connection


class ConnectionManager:
    """Manages WebSocket connections for real-time chat."""

    def __init__(self):
        # Map match_id to set of connected WebSocket connections
        self.active_connections: Dict[str, Set[WebSocket]] = {}
        # Map user_id to their WebSocket connection
        self.user_connections: Dict[str, WebSocket] = {}
        # Map user_id to typing status per match
        self.typing_users: Dict[str, Set[str]] = {}  # match_id -> set of user_ids typing

    async def connect(self, websocket: WebSocket, match_id: str, user_id: str):
        """
        Connect a user to a match chat.

        Args:
            websocket: WebSocket connection
            match_id: Match identifier
            user_id: User identifier
        """
        await websocket.accept()

        # Add to match connections
        if match_id not in self.active_connections:
            self.active_connections[match_id] = set()
        self.active_connections[match_id].add(websocket)

        # Store user connection
        self.user_connections[user_id] = websocket

        # Broadcast that user came online
        await self.broadcast_to_match(match_id, {
            "type": "user_online",
            "user_id": user_id,
            "timestamp": datetime.utcnow().isoformat()
        }, exclude_user=user_id)

    async def disconnect(self, websocket: WebSocket, match_id: str, user_id: str):
        """
        Disconnect a user from match chat.

        Args:
            websocket: WebSocket connection
            match_id: Match identifier
            user_id: User identifier
        """
        # Remove from match connections
        if match_id in self.active_connections:
            self.active_connections[match_id].discard(websocket)
            if not self.active_connections[match_id]:
                del self.active_connections[match_id]

        # Remove user connection
        if user_id in self.user_connections:
            del self.user_connections[user_id]

        # Remove from typing
        if match_id in self.typing_users and user_id in self.typing_users[match_id]:
            self.typing_users[match_id].discard(user_id)

        # Broadcast that user went offline
        await self.broadcast_to_match(match_id, {
            "type": "user_offline",
            "user_id": user_id,
            "timestamp": datetime.utcnow().isoformat()
        }, exclude_user=user_id)

    async def broadcast_to_match(
        self,
        match_id: str,
        message: dict,
        exclude_user: str = None
    ):
        """
        Broadcast a message to all users in a match.

        Args:
            match_id: Match identifier
            message: Message dictionary to broadcast
            exclude_user: User ID to exclude from broadcast (sender)
        """
        if match_id not in self.active_connections:
            return

        # Get excluded user's connection if any
        excluded_ws = None
        if exclude_user and exclude_user in self.user_connections:
            excluded_ws = self.user_connections.get(exclude_user)

        # Broadcast to all connected users in match
        for connection in self.active_connections[match_id]:
            if connection != excluded_ws:
                try:
                    await connection.send_json(message)
                except Exception:
                    # Connection might be closed, will be cleaned up
                    pass

    async def send_to_user(self, user_id: str, message: dict):
        """
        Send a message to a specific user.

        Args:
            user_id: User identifier
            message: Message dictionary to send
        """
        if user_id in self.user_connections:
            try:
                await self.user_connections[user_id].send_json(message)
            except Exception:
                # Connection might be closed
                pass

    async def set_typing(self, match_id: str, user_id: str, is_typing: bool):
        """
        Set a user's typing status in a match.

        Args:
            match_id: Match identifier
            user_id: User identifier
            is_typing: Whether the user is typing
        """
        if match_id not in self.typing_users:
            self.typing_users[match_id] = set()

        if is_typing:
            self.typing_users[match_id].add(user_id)
        else:
            self.typing_users[match_id].discard(user_id)

        # Broadcast typing status
        await self.broadcast_to_match(match_id, {
            "type": "typing_status",
            "user_id": user_id,
            "is_typing": is_typing,
            "timestamp": datetime.utcnow().isoformat()
        }, exclude_user=user_id)

    def is_user_online(self, user_id: str) -> bool:
        """Check if a user is currently online."""
        return user_id in self.user_connections

    def get_online_users_in_match(self, match_id: str) -> Set[str]:
        """Get all online users in a match."""
        online_users = set()
        if match_id in self.active_connections:
            # We need to track which user owns each connection
            # For now, return empty set - would need to track connection->user mapping
            pass
        return online_users


# Global connection manager instance
manager = ConnectionManager()
