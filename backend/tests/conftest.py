import pytest
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from httpx import AsyncClient, ASGITransport
import fakeredis.aioredis

from app.models import Base
from app.config import Settings, get_settings
from app.database import get_db_session
from app.redis import get_redis
from app.repositories.url import URLRepository
from app.services.cache import CacheService
from app.services.url import URLService
from app.services.analytics import AnalyticsService
from app.main import app


@pytest.fixture
def settings():
    return Settings(
        DATABASE_URL="sqlite+aiosqlite:///:memory:",
        REDIS_URL="redis://localhost:6379/0",
        BASE_URL="http://testserver",
        SHORT_CODE_LENGTH=7,
        URL_DEFAULT_TTL_SECONDS=86400,
        RATE_LIMIT_REQUESTS=10,
        RATE_LIMIT_WINDOW_SECONDS=60,
    )


@pytest.fixture
async def engine():
    engine = create_async_engine("sqlite+aiosqlite:///:memory:")
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield engine
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
    await engine.dispose()


@pytest.fixture
async def db_session(engine):
    session_factory = async_sessionmaker(bind=engine, class_=AsyncSession, expire_on_commit=False)
    async with session_factory() as session:
        yield session
        await session.rollback()


@pytest.fixture
async def fake_redis():
    redis = fakeredis.aioredis.FakeRedis(decode_responses=True)
    yield redis
    await redis.flushall()
    await redis.aclose()


@pytest.fixture
def url_repository(db_session):
    return URLRepository(db_session)


@pytest.fixture
def cache_service(fake_redis):
    return CacheService(fake_redis)


@pytest.fixture
def url_service(url_repository, cache_service, settings):
    return URLService(url_repository, cache_service, settings)


@pytest.fixture
def analytics_service(url_repository, cache_service):
    return AnalyticsService(url_repository, cache_service)


@pytest.fixture
async def client(db_session, fake_redis, settings):
    """AsyncClient with dependency overrides for testing."""

    async def override_get_db_session():
        yield db_session

    async def override_get_redis():
        return fake_redis

    app.dependency_overrides[get_db_session] = override_get_db_session
    app.dependency_overrides[get_redis] = override_get_redis
    app.dependency_overrides[get_settings] = lambda: settings

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as c:
        yield c

    app.dependency_overrides.clear()
