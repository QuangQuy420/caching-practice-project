from fastapi import FastAPI
from app.api.routes.urls import router as urls_router
from app.api.routes.analytics import router as analytics_router
from app.api.routes.health import router as health_router


def register_routes(app: FastAPI) -> None:
    app.include_router(urls_router)
    app.include_router(analytics_router)
    app.include_router(health_router)
