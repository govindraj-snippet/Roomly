"""
Discovery API tests.
"""
import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession


pytestmark = pytest.mark.asyncio


class TestDiscoveryActions:
    """Test discovery actions (connect, shortlist, pass, super-match)."""

    async def test_connect_user(
        self, client: AsyncClient, db_session: AsyncSession
    ) -> None:
        """Test connecting with a user."""
        # Register two users
        await client.post(
            "/api/auth/register",
            json={
                "email": "user1@example.com",
                "password": "TestPassword123!",
                "name": "User One",
            },
        )

        await client.post(
            "/api/auth/register",
            json={
                "email": "user2@example.com",
                "password": "TestPassword123!",
                "name": "User Two",
            },
        )

        # Login as first user
        login_response = await client.post(
            "/api/auth/login",
            json={
                "email": "user1@example.com",
                "password": "TestPassword123!",
            },
        )
        token = login_response.json()["tokens"]["access_token"]

        # Get second user's ID (would need to add a user lookup endpoint)
        # For now, this test demonstrates the structure

    async def test_shortlist_user(
        self, client: AsyncClient
    ) -> None:
        """Test shortlisting a user."""
        # Test implementation
        pass

    async def test_pass_user(
        self, client: AsyncClient
    ) -> None:
        """Test passing on a user."""
        # Test implementation
        pass


class TestMyShortlists:
    """Test getting user's shortlists."""

    async def test_get_my_shortlists(
        self, client: AsyncClient
    ) -> None:
        """Test retrieving shortlisted users."""
        # Test implementation
        pass


class TestMyConnections:
    """Test getting user's connections."""

    async def test_get_my_connections(
        self, client: AsyncClient
    ) -> None:
        """Test retrieving user connections."""
        # Test implementation
        pass
