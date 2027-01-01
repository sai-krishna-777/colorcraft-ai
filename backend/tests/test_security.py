from fastapi.testclient import TestClient

from app.config import settings
from app.main import app


def test_access_key_required(monkeypatch):
    monkeypatch.setattr(settings, "app_access_key", "secret")
    assert TestClient(app).post("/api/generate", json={"object_name": "Rose"}).status_code == 401
