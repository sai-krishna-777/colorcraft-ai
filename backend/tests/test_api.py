from fastapi.testclient import TestClient

from app.config import settings
from app.main import app

client = TestClient(app)


def test_health():
    assert client.get("/api/health").json() == {"status": "ok"}


def test_rejects_blank_name():
    assert client.post("/api/generate", json={"object_name": "  "}).status_code == 422


def test_missing_key(monkeypatch):
    monkeypatch.setattr(settings, "openai_api_key", "")
    assert client.post("/api/generate", json={"object_name": "Elephant"}).status_code == 503


def test_generate_saves_image(monkeypatch, tmp_path):
    from app.services import images
    png = b"test-bytes"
    monkeypatch.setattr(settings, "openai_api_key", "test")
    monkeypatch.setattr(images, "IMAGE_DIR", tmp_path)
    monkeypatch.setattr(images, "openai_image", lambda *_: png)
    monkeypatch.setattr("app.services.cleanup.clean", lambda data, _: data)
    body = client.post("/api/generate", json={"object_name": "Rose"}).json()
    assert "Rose" in body["prompt"]
    assert client.get(f"/api/images/{body['id']}").content == b"test-bytes"
