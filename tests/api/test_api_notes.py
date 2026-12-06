import pytest
from httpx2 import AsyncClient


@pytest.mark.anyio
async def test_create_note_successful(async_client: AsyncClient) -> None:
    response = await async_client.post("/notes", json={"name": "Bergamot"})
    assert response.status_code == 201

    data = response.json()
    assert data["name"] == "Bergamot"
    assert data["is_verified"] is False
    assert data["id"] > 0


@pytest.mark.anyio
async def test_create_duplicate_note_returns_409(async_client: AsyncClient) -> None:
    initial_response = await async_client.post("/notes", json={"name": "Bergamot"})
    assert initial_response.status_code == 201

    response = await async_client.post(
        "/notes",
        json={"name": "  BERGAMOT  "},
    )

    assert response.status_code == 409
    assert response.json()["detail"] == "This note already exists."


@pytest.mark.anyio
async def test_create_note_invalid_body_returns_422(
    async_client: AsyncClient,
) -> None:
    response = await async_client.post(
        "/notes",
        json={"name": " "},
    )

    assert response.status_code == 422
