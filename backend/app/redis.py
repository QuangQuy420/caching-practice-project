import redis.asyncio

from app.config import Settings

_redis_pool: redis.asyncio.Redis | None = None


def init_redis(settings: Settings) -> None:
    global _redis_pool
    _redis_pool = redis.asyncio.from_url(settings.REDIS_URL, decode_responses=True)


async def get_redis() -> redis.asyncio.Redis:
    if _redis_pool is None:
        raise RuntimeError("Redis not initialised. Call init_redis() first.")
    return _redis_pool


async def close_redis() -> None:
    global _redis_pool
    if _redis_pool is not None:
        await _redis_pool.aclose()
        _redis_pool = None
