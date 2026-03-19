from fastapi import APIRouter, Depends, BackgroundTasks, Request
from fastapi.responses import RedirectResponse

from app.schemas.url import URLCreate, URLResponse
from app.services.url import URLService
from app.api.dependencies import get_url_service, rate_limit
from app.config import get_settings
from app.exceptions import URLNotFoundException

router = APIRouter()


@router.post("/api/v1/urls", response_model=URLResponse, status_code=201)
async def create_url(
    body: URLCreate,
    service: URLService = Depends(get_url_service),
    _: None = Depends(rate_limit),
):
    settings = get_settings()
    url = await service.create_short_url(
        original_url=str(body.original_url),
        custom_code=body.custom_code,
        expires_in=body.expires_in_seconds,
    )
    return URLResponse(
        short_code=url.short_code,
        original_url=url.original_url,
        short_url=f"{settings.BASE_URL}/r/{url.short_code}",
        created_at=url.created_at,
        expires_at=url.expires_at,
        click_count=url.click_count,
    )


@router.get("/api/v1/urls/{short_code}", response_model=URLResponse)
async def get_url_info(
    short_code: str,
    service: URLService = Depends(get_url_service),
):
    # Need to get full URL object from repo for metadata
    url_str = await service.resolve_url(short_code)
    if not url_str:
        raise URLNotFoundException(short_code)
    settings = get_settings()
    # Get the full URL object from the repo (through the service's repo)
    url_obj = await service.repo.get_by_short_code(short_code)
    return URLResponse(
        short_code=url_obj.short_code,
        original_url=url_obj.original_url,
        short_url=f"{settings.BASE_URL}/r/{url_obj.short_code}",
        created_at=url_obj.created_at,
        expires_at=url_obj.expires_at,
        click_count=url_obj.click_count,
    )


@router.delete("/api/v1/urls/{short_code}", status_code=204)
async def delete_url(
    short_code: str,
    service: URLService = Depends(get_url_service),
):
    deleted = await service.delete_url(short_code)
    if not deleted:
        raise URLNotFoundException(short_code)


@router.get("/r/{short_code}")
async def redirect_url(
    short_code: str,
    request: Request,
    background_tasks: BackgroundTasks,
    service: URLService = Depends(get_url_service),
):
    original_url = await service.resolve_url(short_code)
    if not original_url:
        raise URLNotFoundException(short_code)

    background_tasks.add_task(
        service.record_click,
        short_code=short_code,
        ip=request.client.host if request.client else None,
        user_agent=request.headers.get("user-agent"),
        referrer=request.headers.get("referer"),
    )
    return RedirectResponse(url=original_url, status_code=307)
