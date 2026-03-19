from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse


class URLShortenerException(Exception):
    def __init__(self, status_code: int, detail: str, error_code: str):
        self.status_code = status_code
        self.detail = detail
        self.error_code = error_code


class URLNotFoundException(URLShortenerException):
    def __init__(self, short_code: str):
        super().__init__(404, f"URL with code '{short_code}' not found", "URL_NOT_FOUND")


class URLExpiredException(URLShortenerException):
    def __init__(self, short_code: str):
        super().__init__(410, f"URL with code '{short_code}' has expired", "URL_EXPIRED")


class ShortCodeExistsException(URLShortenerException):
    def __init__(self, short_code: str):
        super().__init__(409, f"Short code '{short_code}' already exists", "SHORT_CODE_EXISTS")


class RateLimitExceededException(URLShortenerException):
    def __init__(self, retry_after: int = 60):
        super().__init__(429, "Rate limit exceeded", "RATE_LIMIT_EXCEEDED")
        self.retry_after = retry_after


async def url_shortener_exception_handler(request: Request, exc: URLShortenerException) -> JSONResponse:
    headers = {}
    if isinstance(exc, RateLimitExceededException):
        headers["Retry-After"] = str(exc.retry_after)
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": exc.detail, "error_code": exc.error_code},
        headers=headers,
    )


def register_exception_handlers(app: FastAPI) -> None:
    app.add_exception_handler(URLShortenerException, url_shortener_exception_handler)
