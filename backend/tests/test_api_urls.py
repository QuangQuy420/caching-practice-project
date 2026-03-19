"""Integration tests for URL API endpoints."""


async def test_create_url_returns_201(client):
    """POST /api/v1/urls with a valid URL should return 201 and the expected body."""
    response = await client.post(
        "/api/v1/urls",
        json={"original_url": "https://example.com/long-path"},
    )
    assert response.status_code == 201

    body = response.json()
    assert "short_code" in body
    assert body["original_url"] == "https://example.com/long-path"
    assert "short_url" in body
    assert "created_at" in body
    assert body["click_count"] == 0


async def test_create_url_invalid_url_returns_422(client):
    """POST /api/v1/urls with an invalid URL should return 422."""
    response = await client.post(
        "/api/v1/urls",
        json={"original_url": "not-a-valid-url"},
    )
    assert response.status_code == 422


async def test_redirect_returns_307(client):
    """GET /r/{code} for an existing URL should return 307 with a Location header."""
    create_response = await client.post(
        "/api/v1/urls",
        json={"original_url": "https://example.com/redirect-target"},
    )
    assert create_response.status_code == 201
    short_code = create_response.json()["short_code"]

    response = await client.get(f"/r/{short_code}", follow_redirects=False)
    assert response.status_code == 307
    assert response.headers["location"] == "https://example.com/redirect-target"


async def test_redirect_nonexistent_returns_404(client):
    """GET /r/nonexistent should return 404."""
    response = await client.get("/r/nonexistent", follow_redirects=False)
    assert response.status_code == 404


async def test_get_url_info(client):
    """GET /api/v1/urls/{code} should return 200 with URL metadata."""
    create_response = await client.post(
        "/api/v1/urls",
        json={"original_url": "https://example.com/info"},
    )
    assert create_response.status_code == 201
    short_code = create_response.json()["short_code"]

    response = await client.get(f"/api/v1/urls/{short_code}")
    assert response.status_code == 200

    body = response.json()
    assert body["short_code"] == short_code
    assert body["original_url"] == "https://example.com/info"


async def test_delete_url_returns_204(client):
    """DELETE /api/v1/urls/{code} should return 204 after a successful deletion."""
    create_response = await client.post(
        "/api/v1/urls",
        json={"original_url": "https://example.com/to-delete"},
    )
    assert create_response.status_code == 201
    short_code = create_response.json()["short_code"]

    delete_response = await client.delete(f"/api/v1/urls/{short_code}")
    assert delete_response.status_code == 204
