"""Unit tests for URLService."""


async def test_create_short_url_generates_code(url_service, url_repository, settings):
    """Creating a URL should generate a short code with the correct length and persist to DB."""
    url = await url_service.create_short_url("https://example.com/some/long/path")

    assert url.short_code is not None
    assert len(url.short_code) == settings.SHORT_CODE_LENGTH
    assert url.original_url == "https://example.com/some/long/path"

    # Verify URL exists in the database
    from_db = await url_repository.get_by_short_code(url.short_code)
    assert from_db is not None
    assert from_db.original_url == "https://example.com/some/long/path"


async def test_create_short_url_with_custom_code(url_service, url_repository):
    """Creating a URL with a custom code should use that code exactly."""
    url = await url_service.create_short_url(
        "https://example.com", custom_code="mycode"
    )

    assert url.short_code == "mycode"

    from_db = await url_repository.get_by_short_code("mycode")
    assert from_db is not None
    assert from_db.short_code == "mycode"


async def test_resolve_url_cache_miss_then_hit(url_service, cache_service):
    """First resolve should populate the cache; second resolve should hit cache."""
    url = await url_service.create_short_url("https://example.com/cached")
    short_code = url.short_code

    # Clear the cache to simulate a cold cache state
    await cache_service.invalidate_url(short_code)

    # First call — cache miss, should hit the DB and populate the cache
    resolved = await url_service.resolve_url(short_code)
    assert resolved == "https://example.com/cached"

    # Verify the value is now in the cache
    cached_value = await cache_service.get_url_mapping(short_code)
    assert cached_value == "https://example.com/cached"

    # Second call — should be served from cache
    resolved_again = await url_service.resolve_url(short_code)
    assert resolved_again == "https://example.com/cached"


async def test_resolve_url_nonexistent(url_service):
    """Resolving an unknown short code should return None."""
    result = await url_service.resolve_url("doesnotexist")
    assert result is None


async def test_delete_url_invalidates_cache(url_service, cache_service):
    """Deleting a URL should remove it from the cache."""
    url = await url_service.create_short_url("https://example.com/to-delete")
    short_code = url.short_code

    # Confirm the URL is in the cache
    cached_before = await cache_service.get_url_mapping(short_code)
    assert cached_before == "https://example.com/to-delete"

    # Delete the URL
    deleted = await url_service.delete_url(short_code)
    assert deleted is True

    # Cache entry should now be gone
    cached_after = await cache_service.get_url_mapping(short_code)
    assert cached_after is None
