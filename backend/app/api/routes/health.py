from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text
from redis.asyncio import Redis

from app.database import get_db_session
from app.redis import get_redis

router = APIRouter()


@router.get("/health")
async def health_check(
    db: AsyncSession = Depends(get_db_session),
    redis: Redis = Depends(get_redis),
):
    result = {"status": "healthy", "database": "ok", "redis": "ok"}
    try:
        await db.execute(text("SELECT 1"))
    except Exception:
        result["database"] = "error"
        result["status"] = "unhealthy"
    try:
        await redis.ping()
    except Exception:
        result["redis"] = "error"
        result["status"] = "unhealthy"
    return result
