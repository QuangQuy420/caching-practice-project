"""Integration tests for analytics API endpoints."""


async def test_get_analytics_returns_stats(client):
    """GET /api/v1/analytics/{code} for an existing URL should return 200 with stats."""
    create_response = await client.post(
        "/api/v1/urls",
        json={"original_url": "https://example.com/analytics-target"},
    )
    assert create_response.status_code == 201
    short_code = create_response.json()["short_code"]

    response = await client.get(f"/api/v1/analytics/{short_code}")
    assert response.status_code == 200

    body = response.json()
    assert body["short_code"] == short_code
    assert body["original_url"] == "https://example.com/analytics-target"
    assert "total_clicks" in body
    assert isinstance(body["total_clicks"], int)
    assert "clicks_by_day" in body
    assert isinstance(body["clicks_by_day"], list)
    assert "recent_clicks" in body
    assert isinstance(body["recent_clicks"], list)


async def test_get_analytics_unknown_url_returns_404(client):
    """GET /api/v1/analytics/{code} for a non-existent code should return 404."""
    response = await client.get("/api/v1/analytics/unknowncode")
    assert response.status_code == 404
