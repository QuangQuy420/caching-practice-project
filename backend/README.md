# URL Shortener Service with Analytics

A FastAPI-based URL shortener with Redis caching, real-time click analytics, and rate limiting. Built as a practice project for learning async Python, caching patterns, and software design principles.

## Tech Stack

- **FastAPI** + Uvicorn (async web framework)
- **PostgreSQL** + async SQLAlchemy (persistence)
- **Redis** (caching, rate limiting, real-time counters)
- **Pydantic v2** (validation, settings management)
- **Alembic** (database migrations)
- **Docker Compose** (local development)

## Concepts Practiced

| Concept | Where |
|---|---|
| Async/Await | All DB and Redis operations use async drivers (`asyncpg`, `redis.asyncio`) |
| Dependency Injection | `app/api/dependencies.py` — FastAPI `Depends()` wires DB, Redis, repos, services |
| Singleton Pattern | `app/database.py`, `app/redis.py` — engine and connection pool created once |
| Pydantic Validation | `app/schemas/url.py` — `HttpUrl` validation, `ConfigDict(from_attributes=True)` |
| Repository Pattern | `app/repositories/` — abstract base + URL repository, repos never commit |
| Cache-Aside | `URLService.resolve_url()` — check Redis first, fallback to DB, populate cache |
| Write-Through | `URLService.create_short_url()` — write to DB and Redis in one operation |
| Cache Invalidation | TTL-based expiry + manual invalidation on delete/update |
| Rate Limiting | Redis sliding window counter (`INCR` + `EXPIRE`) in `CacheService` |
| Background Tasks | `record_click` runs via `BackgroundTasks` — redirect returns immediately |
| Middleware | `app/middleware/timing.py` — `X-Process-Time` header + request logging |
| Custom Exceptions | `app/exceptions.py` — exception hierarchy with centralized handler |
| Settings Management | `app/config.py` — `pydantic-settings` with `.env` file support |

## Project Structure

```
app/
├── main.py              # FastAPI app, lifespan, middleware registration
├── config.py            # Settings (pydantic-settings, @lru_cache singleton)
├── database.py          # Async SQLAlchemy engine + session factory
├── redis.py             # Async Redis connection pool
├── exceptions.py        # Custom exceptions + handlers
├── models/
│   └── url.py           # URL, ClickEvent (SQLAlchemy ORM)
├── schemas/
│   └── url.py           # URLCreate, URLResponse, URLStats (Pydantic v2)
├── repositories/
│   ├── base.py          # Abstract BaseRepository[T]
│   └── url.py           # URLRepository (queries, never commits)
├── services/
│   ├── cache.py         # CacheService (Redis operations, rate limiting)
│   ├── url.py           # URLService (business logic, caching patterns)
│   └── analytics.py     # AnalyticsService (stats with cache)
├── api/
│   ├── dependencies.py  # DI graph (DB session, repos, services, rate limiter)
│   └── routes/
│       ├── urls.py      # POST/GET/DELETE /api/v1/urls, GET /r/{code}
│       ├── analytics.py # GET /api/v1/analytics/{code}
│       └── health.py    # GET /health
└── middleware/
    └── timing.py        # TimingMiddleware (X-Process-Time header)
tests/
├── conftest.py          # Fixtures (in-memory SQLite, fakeredis, AsyncClient)
├── test_url_service.py
├── test_cache_service.py
├── test_api_urls.py
├── test_api_analytics.py
└── test_rate_limiter.py
```

## Getting Started

### Prerequisites

- Python 3.12+
- [uv](https://docs.astral.sh/uv/) (package manager)
- Docker & Docker Compose (for Postgres + Redis)

### Local Development

```bash
# Start Postgres and Redis
docker compose up -d postgres redis

# Install dependencies
uv sync

# Run database migrations
uv run alembic upgrade head

# Start the dev server
uv run uvicorn app.main:app --reload
```

The API is available at `http://localhost:8000`. Interactive docs at `http://localhost:8000/docs`.

### Run with Docker Compose (full stack)

```bash
docker compose up --build
```

### Run Tests

Tests use in-memory SQLite and fakeredis — no Docker required.

```bash
uv run pytest -v
```

## API Endpoints

### URL Management

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/v1/urls` | Shorten a URL |
| `GET` | `/api/v1/urls/{code}` | Get URL metadata |
| `DELETE` | `/api/v1/urls/{code}` | Delete a shortened URL |
| `GET` | `/r/{code}` | Redirect to original URL (307) |

### Analytics

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/v1/analytics/{code}` | Get click stats for a URL |

### Health

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Check DB and Redis connectivity |

### Example Usage

```bash
# Shorten a URL
curl -X POST http://localhost:8000/api/v1/urls \
  -H "Content-Type: application/json" \
  -d '{"original_url": "https://example.com/very/long/path"}'

# Response:
# {
#   "short_code": "aB3kX9m",
#   "original_url": "https://example.com/very/long/path",
#   "short_url": "http://localhost:8000/r/aB3kX9m",
#   "created_at": "2026-03-19T12:00:00Z",
#   "expires_at": "2026-03-20T12:00:00Z",
#   "click_count": 0
# }

# Use the short URL (redirects with 307)
curl -L http://localhost:8000/r/aB3kX9m

# View analytics
curl http://localhost:8000/api/v1/analytics/aB3kX9m

# Delete a URL
curl -X DELETE http://localhost:8000/api/v1/urls/aB3kX9m
```

## Redis Key Schema

| Key Pattern | Type | Purpose |
|---|---|---|
| `url:{code}` | string | Cached URL mapping (original URL) |
| `clicks:{code}` | integer | Real-time click counter |
| `rate:{ip}` | integer (with TTL) | Rate limit counter per IP |
| `analytics:{code}` | string (JSON) | Cached analytics response (5-min TTL) |

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `DATABASE_URL` | `postgresql+asyncpg://...` | Async database connection string |
| `REDIS_URL` | `redis://localhost:6379/0` | Redis connection string |
| `BASE_URL` | `http://localhost:8000` | Base URL for generating short links |
| `SHORT_CODE_LENGTH` | `7` | Length of generated short codes |
| `URL_DEFAULT_TTL_SECONDS` | `86400` | Default URL expiration (24h) |
| `RATE_LIMIT_REQUESTS` | `100` | Max requests per window per IP |
| `RATE_LIMIT_WINDOW_SECONDS` | `60` | Rate limit window duration |
