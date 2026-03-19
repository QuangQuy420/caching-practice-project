import json

from app.repositories.url import URLRepository
from app.services.cache import CacheService


class AnalyticsService:
    def __init__(self, repo: URLRepository, cache: CacheService) -> None:
        self._repo = repo
        self._cache = cache

    async def get_url_stats(self, short_code: str) -> dict:
        cached_raw = await self._cache.get_cached_analytics(short_code)
        if cached_raw:
            try:
                return json.loads(cached_raw)
            except (json.JSONDecodeError, ValueError):
                pass

        url = await self._repo.get_by_short_code(short_code)
        if url is None:
            raise ValueError(f"URL with short code '{short_code}' not found.")

        recent_clicks = await self._repo.get_click_events(url.id, limit=50)
        clicks_by_day = await self._repo.get_clicks_by_day(url.id, days=30)

        stats = {
            "short_code": short_code,
            "original_url": url.original_url,
            "created_at": url.created_at.isoformat() if url.created_at else None,
            "expires_at": url.expires_at.isoformat() if url.expires_at else None,
            "is_active": url.is_active,
            "total_clicks": url.click_count,
            "clicks_by_day": [
                {"date": str(day), "count": count}
                for day, count in clicks_by_day
            ],
            "recent_clicks": [
                {
                    "clicked_at": click.clicked_at.isoformat() if click.clicked_at else None,
                    "ip_address": click.ip_address,
                    "user_agent": click.user_agent,
                    "referrer": click.referrer,
                }
                for click in recent_clicks
            ],
        }

        await self._cache.cache_analytics(short_code, json.dumps(stats), ttl=300)

        return stats
