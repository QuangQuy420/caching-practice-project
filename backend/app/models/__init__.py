from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    pass


from app.models.url import URL, ClickEvent  # noqa: E402

__all__ = ["Base", "URL", "ClickEvent"]
