from fastapi import Depends, Request
from sqlalchemy.ext.asyncio import AsyncSession
from redis.asyncio import Redis

from app.config import Settings, get_settings
from app.database import get_db_session
from app.redis import get_redis
from app.repositories.url import URLRepository
from app.services.cache import CacheService
from app.services.url import URLService
from app.services.analytics import AnalyticsService
from app.exceptions import RateLimitExceededException


async def get_db(session: AsyncSession = Depends(get_db_session)):
    """Transaction boundary - commits on success, rollback on error."""
    try:
        yield session
        await session.commit()
    except Exception:
        await session.rollback()
        raise


async def get_url_repository(session: AsyncSession = Depends(get_db)) -> URLRepository:
    return URLRepository(session)


async def get_cache_service(redis: Redis = Depends(get_redis)) -> CacheService:
    return CacheService(redis)


async def get_url_service(
    repo: URLRepository = Depends(get_url_repository),
    cache: CacheService = Depends(get_cache_service),
    settings: Settings = Depends(get_settings),
) -> URLService:
    return URLService(repo, cache, settings)


async def get_analytics_service(
    repo: URLRepository = Depends(get_url_repository),
    cache: CacheService = Depends(get_cache_service),
) -> AnalyticsService:
    return AnalyticsService(repo, cache)


async def rate_limit(
    request: Request,
    cache: CacheService = Depends(get_cache_service),
    settings: Settings = Depends(get_settings),
) -> None:
    client_ip = request.client.host if request.client else "unknown"
    allowed, remaining = await cache.check_rate_limit(
        client_ip, settings.RATE_LIMIT_REQUESTS, settings.RATE_LIMIT_WINDOW_SECONDS
    )
    if not allowed:
        raise RateLimitExceededException(retry_after=settings.RATE_LIMIT_WINDOW_SECONDS)
