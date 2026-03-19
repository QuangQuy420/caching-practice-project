from datetime import datetime, date
from pydantic import BaseModel, HttpUrl, ConfigDict


class URLCreate(BaseModel):
    original_url: HttpUrl
    custom_code: str | None = None
    expires_in_seconds: int | None = None


class URLResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    short_code: str
    original_url: str
    short_url: str
    created_at: datetime
    expires_at: datetime | None = None
    click_count: int = 0


class DailyClicks(BaseModel):
    date: date
    count: int


class ClickDetail(BaseModel):
    clicked_at: datetime
    ip_address: str | None = None
    user_agent: str | None = None
    referrer: str | None = None


class URLStats(BaseModel):
    short_code: str
    original_url: str
    total_clicks: int
    clicks_by_day: list[DailyClicks]
    recent_clicks: list[ClickDetail]


class ErrorResponse(BaseModel):
    detail: str
    error_code: str
