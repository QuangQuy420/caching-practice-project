from fastapi import APIRouter, Depends

from app.schemas.url import URLStats
from app.services.analytics import AnalyticsService
from app.api.dependencies import get_analytics_service, rate_limit
from app.exceptions import URLNotFoundException

router = APIRouter()


@router.get("/api/v1/analytics/{short_code}", response_model=URLStats)
async def get_analytics(
    short_code: str,
    service: AnalyticsService = Depends(get_analytics_service),
    _: None = Depends(rate_limit),
):
    try:
        stats = await service.get_url_stats(short_code)
    except ValueError:
        raise URLNotFoundException(short_code)
    return URLStats(**stats)
