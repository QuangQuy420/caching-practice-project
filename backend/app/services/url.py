import secrets
from datetime import datetime, timedelta, timezone

from app.config import Settings
from app.models.url import ClickEvent, URL
from app.repositories.url import URLRepository
from app.services.cache import CacheService


class URLService:
    def __init__(
        self,
        repo: URLRepository,
        cache: CacheService,
        settings: Settings,
    ) -> None:
        self._repo = repo
        self._cache = cache
        self._settings = settings

    async def create_short_url(
        self,
        original_url: str,
        custom_code: str | None = None,
        expires_in: int | None = None,
    ) -> URL:
        if custom_code is not None:
            existing = await self._repo.get_by_short_code(custom_code)
            if existing is not None:
                raise ValueError(
                    f"Short code '{custom_code}' already exists."
                )
            short_code = custom_code
        else:
            short_code = await self._generate_unique_short_code(
                self._settings.SHORT_CODE_LENGTH
            )

        ttl_seconds = (
            expires_in
            if expires_in is not None
            else self._settings.URL_DEFAULT_TTL_SECONDS
        )
        now = datetime.now(timezone.utc)
        expires_at = now + timedelta(seconds=ttl_seconds) if ttl_seconds else None

        url = URL(
            short_code=short_code,
            original_url=original_url,
            created_at=now,
            expires_at=expires_at,
            is_active=True,
            click_count=0,
        )
        url = await self._repo.create(url)

        await self._cache.set_url_mapping(
            short_code,
            original_url,
            ttl=ttl_seconds if ttl_seconds else None,
        )

        return url

    async def resolve_url(self, short_code: str) -> str | None:
        cached = await self._cache.get_url_mapping(short_code)
        if cached is not None:
            return cached

        url = await self._repo.get_by_short_code(short_code)
        if url is None:
            return None

        ttl: int | None = None
        if url.expires_at is not None:
            remaining = (url.expires_at - datetime.now(timezone.utc)).total_seconds()
            ttl = max(1, int(remaining))

        await self._cache.set_url_mapping(short_code, url.original_url, ttl=ttl)
        return url.original_url

    @property
    def repo(self) -> URLRepository:
        return self._repo

    async def record_click(
        self,
        short_code: str,
        ip: str | None,
        user_agent: str | None,
        referrer: str | None,
    ) -> None:
        await self._cache.increment_click_counter(short_code)

        url = await self._repo.get_by_short_code(short_code)
        if url is None:
            return

        await self._repo.increment_click_count(url.id)

        event = ClickEvent(
            url_id=url.id,
            clicked_at=datetime.now(timezone.utc),
            ip_address=ip,
            user_agent=user_agent,
            referrer=referrer,
        )
        await self._repo.add_click_event(event)

        await self._cache.invalidate_url(short_code)
        await self._cache.cache_analytics(short_code, "", ttl=1)

    async def delete_url(self, short_code: str) -> bool:
        url = await self._repo.get_by_short_code(short_code)
        if url is None:
            return False

        deleted = await self._repo.delete(url.id)

        await self._cache.invalidate_url(short_code)
        # Invalidate analytics cache by overwriting with empty data of TTL=1
        await self._cache.cache_analytics(short_code, "", ttl=1)

        return deleted

    async def _generate_unique_short_code(self, length: int) -> str:
        for _ in range(5):
            code = self._generate_short_code(length)
            existing = await self._repo.get_by_short_code(code)
            if existing is None:
                return code
        raise RuntimeError(
            "Failed to generate a unique short code after 5 attempts."
        )

    @staticmethod
    def _generate_short_code(length: int) -> str:
        raw = secrets.token_urlsafe(length * 2)
        alphanumeric = "".join(ch for ch in raw if ch.isalnum())
        return alphanumeric[:length]
