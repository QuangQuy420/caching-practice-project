"""Integration tests for rate limiting."""


async def test_rate_limit_exceeded_returns_429(client, settings):
    """Sending more requests than the rate limit should result in a 429 response."""
    # settings.RATE_LIMIT_REQUESTS is 10 for tests
    limit = settings.RATE_LIMIT_REQUESTS

    responses = []
    for _ in range(limit + 1):
        response = await client.post(
            "/api/v1/urls",
            json={"original_url": "https://example.com/rate-limit-test"},
        )
        responses.append(response.status_code)

    # The first `limit` requests should succeed (201)
    assert all(status == 201 for status in responses[:limit])

    # The request beyond the limit should be rejected with 429
    assert responses[limit] == 429
