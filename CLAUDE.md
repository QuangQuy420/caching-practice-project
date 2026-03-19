# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A URL shortener service with click analytics, built as a practice project for async Python and caching patterns. Monorepo with a FastAPI backend and Next.js frontend.

## Commands

### Backend (`cd backend`)

```bash
uv sync                                    # Install dependencies
uv run pytest -v                           # Run all tests (no Docker needed)
uv run pytest tests/test_url_service.py    # Run a single test file
uv run ruff check .                        # Lint
uv run ruff format .                       # Format
uv run alembic upgrade head                # Run migrations
uv run uvicorn app.main:app --reload       # Dev server (port 8000)
```

### Frontend (`cd frontend`)

```bash
npm run dev    # Dev server (port 3000)
npm run build  # Production build
npm run lint   # Lint
```

### Full Stack

```bash
docker compose up --build           # All services (Postgres, Redis, FastAPI)
docker compose up -d postgres redis  # Only infrastructure
```

## Architecture

### Backend Layer Structure

```
API Routes → Services → Repositories → DB/Redis
```

- **Repositories** (`app/repositories/`) — query-only, never commit transactions
- **Services** (`app/services/`) — business logic, caching, orchestration
- **Dependencies** (`app/api/dependencies.py`) — FastAPI `Depends()` wires the entire DI graph
- Transactions are committed at the dependency layer via `get_db` session context

### Caching Patterns

- **Cache-aside** for reads: `url.py` service checks Redis → DB fallback → populates cache
- **Write-through** for creates: writes to DB and Redis together
- **Background tasks** for click recording: redirects are non-blocking (FastAPI `BackgroundTasks`)

### Redis Key Schema

| Key | Purpose | TTL |
|-----|---------|-----|
| `url:{code}` | Cached original URL | URL expiry time |
| `clicks:{code}` | Real-time click counter | None |
| `rate:{ip}` | Rate limit counter | 60s (configurable) |
| `analytics:{code}` | Cached analytics JSON | 5 minutes |

### Testing Strategy

Tests use in-memory SQLite (`aiosqlite`) and `fakeredis` — no Docker required. Async fixtures via `pytest-asyncio`. FastAPI DI is overridden in `tests/conftest.py`.

### Key Environment Variables

Copy `backend/.env.example`. Key variables:
- `DATABASE_URL` — async PostgreSQL URL (`postgresql+asyncpg://...`)
- `REDIS_URL` — Redis connection string
- `BASE_URL` — used to construct short link URLs (default: `http://localhost:8000`)
- `NEXT_PUBLIC_API_URL` — frontend env var pointing to backend (default: `http://localhost:8000`)

### Frontend Notes

The frontend `CLAUDE.md` references `AGENTS.md` which notes a breaking change in the installed Next.js version. The app uses the App Router with dynamic routes under `app/analytics/[code]/`.
