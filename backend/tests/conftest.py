import pytest

from app.config import settings


@pytest.fixture(autouse=True)
def openai_provider(monkeypatch):
    monkeypatch.setattr(settings, "image_provider", "openai")
    monkeypatch.setattr(settings, "app_access_key", "")
