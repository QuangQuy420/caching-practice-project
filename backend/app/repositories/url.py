from datetime import date, datetime, timezone
from typing import Sequence

from sqlalchemy import func, select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.url import ClickEvent, URL
from app.repositories.base import BaseRepository


class URLRepository(BaseRepository[URL]):
    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    async def get_by_id(self, id: int) -> URL | None:
        result = await self._session.execute(select(URL).where(URL.id == id))
        return result.scalar_one_or_none()

    async def get_by_short_code(self, short_code: str) -> URL | None:
        now = datetime.now(timezone.utc)
        stmt = select(URL).where(
            URL.short_code == short_code,
            URL.is_active == True,  # noqa: E712
            (URL.expires_at == None) | (URL.expires_at > now),  # noqa: E711
        )
        result = await self._session.execute(stmt)
        return result.scalar_one_or_none()

    async def create(self, entity: URL) -> URL:
        self._session.add(entity)
        await self._session.flush()
        return entity

    async def update(self, entity: URL) -> URL:
        merged = await self._session.merge(entity)
        await self._session.flush()
        return merged

    async def delete(self, id: int) -> bool:
        stmt = (
            update(URL)
            .where(URL.id == id)
            .values(is_active=False)
        )
        result = await self._session.execute(stmt)
        await self._session.flush()
        return result.rowcount > 0

    async def increment_click_count(self, url_id: int) -> None:
        stmt = (
            update(URL)
            .where(URL.id == url_id)
            .values(click_count=URL.click_count + 1)
        )
        await self._session.execute(stmt)
        await self._session.flush()

    async def add_click_event(self, event: ClickEvent) -> ClickEvent:
        self._session.add(event)
        await self._session.flush()
        return event

    async def get_click_events(
        self, url_id: int, limit: int = 50
    ) -> Sequence[ClickEvent]:
        stmt = (
            select(ClickEvent)
            .where(ClickEvent.url_id == url_id)
            .order_by(ClickEvent.clicked_at.desc())
            .limit(limit)
        )
        result = await self._session.execute(stmt)
        return result.scalars().all()

    async def get_clicks_by_day(
        self, url_id: int, days: int = 30
    ) -> list[tuple[date, int]]:
        click_date_col = func.date(ClickEvent.clicked_at).label("click_date")
        stmt = (
            select(click_date_col, func.count(ClickEvent.id).label("count"))
            .where(ClickEvent.url_id == url_id)
            .group_by(click_date_col)
            .order_by(click_date_col.desc())
            .limit(days)
        )
        result = await self._session.execute(stmt)
        return [(row.click_date, row.count) for row in result.all()]
