"""Unit tests for CacheService."""


async def test_set_and_get_url_mapping(cache_service):
    """Setting a URL mapping should allow retrieving the same value."""
    await cache_service.set_url_mapping("abc1234", "https://example.com")
    result = await cache_service.get_url_mapping("abc1234")
    assert result == "https://example.com"


async def test_get_url_mapping_nonexistent(cache_service):
    """Getting a mapping for a key that was never set should return None."""
    result = await cache_service.get_url_mapping("nonexistent")
    assert result is None


async def test_invalidate_url(cache_service):
    """Invalidating a URL mapping should remove it from the cache."""
    await cache_service.set_url_mapping("todelete", "https://example.com/delete-me")

    # Confirm it is present
    assert await cache_service.get_url_mapping("todelete") == "https://example.com/delete-me"

    # Invalidate and confirm it is gone
    await cache_service.invalidate_url("todelete")
    assert await cache_service.get_url_mapping("todelete") is None


async def test_rate_limit_allows_under_limit(cache_service):
    """Requests that stay within the limit should all be allowed."""
    limit = 5
    window = 60
    client_ip = "192.168.1.1"

    for i in range(limit):
        allowed, remaining = await cache_service.check_rate_limit(client_ip, limit, window)
        assert allowed is True
        assert remaining == limit - (i + 1)


async def test_rate_limit_blocks_over_limit(cache_service):
    """Requests exceeding the limit should be blocked and return (False, 0)."""
    limit = 3
    window = 60
    client_ip = "10.0.0.1"

    # Use up all allowed requests
    for _ in range(limit):
        await cache_service.check_rate_limit(client_ip, limit, window)

    # The next request should be rejected
    allowed, remaining = await cache_service.check_rate_limit(client_ip, limit, window)
    assert allowed is False
    assert remaining == 0


async def test_click_counter_increment(cache_service):
    """Incrementing the click counter 3 times should result in a count of 3."""
    short_code = "clickme"

    await cache_service.increment_click_counter(short_code)
    await cache_service.increment_click_counter(short_code)
    await cache_service.increment_click_counter(short_code)

    count = await cache_service.get_click_counter(short_code)
    assert count == 3
