"""
Redis connection pool and basic utilities.
"""
from typing import Optional
import redis.asyncio as redis
from app.core.config import settings

# Redis connection pool
redis_pool: Optional[redis.ConnectionPool] = None


async def get_redis_connection() -> redis.Redis:
    """Get Redis connection from pool."""
    global redis_pool
    if redis_pool is None:
        redis_pool = redis.ConnectionPool.from_url(
            settings.REDIS_URL,
            encoding="utf-8",
            decode_responses=True
        )
    return redis.Redis(connection_pool=redis_pool)


async def close_redis() -> None:
    """Close Redis connection pool."""
    global redis_pool
    if redis_pool:
        await redis_pool.aclose()
        redis_pool = None


async def cache_get(key: str) -> Optional[str]:
    """
    Get value from Redis cache.

    Args:
        key: Cache key

    Returns:
        Cached value or None if not found/error
    """
    try:
        r = await get_redis_connection()
        value = await r.get(key)
        return value
    except Exception:
        # Gracefully fail if Redis is not available
        return None


async def cache_set(key: str, value: str, ex: int = 300) -> bool:
    """
    Set value in Redis cache with expiration.

    Args:
        key: Cache key
        value: Value to cache
        ex: Expiration time in seconds (default: 5 minutes)

    Returns:
        True if successful, False on error
    """
    try:
        r = await get_redis_connection()
        await r.set(key, value, ex=ex)
        return True
    except Exception:
        # Gracefully fail if Redis is not available
        return False


async def cache_delete(key: str) -> bool:
    """
    Delete value from Redis cache.

    Args:
        key: Cache key to delete

    Returns:
        True if successful, False on error
    """
    try:
        r = await get_redis_connection()
        await r.delete(key)
        return True
    except Exception:
        # Gracefully fail if Redis is not available
        return False


async def cache_exists(key: str) -> bool:
    """
    Check if key exists in Redis cache.

    Args:
        key: Cache key to check

    Returns:
        True if key exists, False otherwise
    """
    try:
        r = await get_redis_connection()
        return await r.exists(key) > 0
    except Exception:
        return False
