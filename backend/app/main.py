from contextlib import asynccontextmanager

import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.database import close_db, init_db
from app.redis import close_redis, init_redis


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    settings = get_settings()
    init_db(settings)
    init_redis(settings)
    yield
    # Shutdown
    await close_db()
    await close_redis()


app = FastAPI(
    title="URL Shortener",
    description="URL Shortener Service with Analytics",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from app.api.routes import register_routes
from app.exceptions import register_exception_handlers
from app.middleware.timing import TimingMiddleware

register_routes(app)
register_exception_handlers(app)
app.add_middleware(TimingMiddleware)


if __name__ == "__main__":
    settings = get_settings()
    uvicorn.run(
        "app.main:app",
        host=settings.APP_HOST,
        port=settings.APP_PORT,
        reload=False,
    )
