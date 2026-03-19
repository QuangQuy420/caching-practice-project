import redis.asyncio


class CacheService:
    def __init__(self, redis: redis.asyncio.Redis) -> None:
        self._redis = redis

    def _url_key(self, short_code: str) -> str:
        return f"url:{short_code}"

    def _clicks_key(self, short_code: str) -> str:
        return f"clicks:{short_code}"

    def _rate_key(self, client_ip: str) -> str:
        return f"rate:{client_ip}"

    def _analytics_key(self, short_code: str) -> str:
        return f"analytics:{short_code}"

    async def get_url_mapping(self, short_code: str) -> str | None:
        return await self._redis.get(self._url_key(short_code))

    async def set_url_mapping(
        self, short_code: str, original_url: str, ttl: int | None = None
    ) -> None:
        key = self._url_key(short_code)
        if ttl is not None:
            await self._redis.set(key, original_url, ex=ttl)
        else:
            await self._redis.set(key, original_url)

    async def invalidate_url(self, short_code: str) -> None:
        await self._redis.delete(self._url_key(short_code))

    async def increment_click_counter(self, short_code: str) -> int:
        return await self._redis.incr(self._clicks_key(short_code))

    async def get_click_counter(self, short_code: str) -> int:
        value = await self._redis.get(self._clicks_key(short_code))
        if value is None:
            return 0
        return int(value)

    async def check_rate_limit(
        self, client_ip: str, limit: int, window: int
    ) -> tuple[bool, int]:
        key = self._rate_key(client_ip)
        count = await self._redis.incr(key)
        if count == 1:
            await self._redis.expire(key, window)
        is_allowed = count <= limit
        remaining = max(0, limit - count)
        return is_allowed, remaining

    async def cache_analytics(self, short_code: str, data: str, ttl: int = 300) -> None:
        await self._redis.set(self._analytics_key(short_code), data, ex=ttl)

    async def get_cached_analytics(self, short_code: str) -> str | None:
        return await self._redis.get(self._analytics_key(short_code))
