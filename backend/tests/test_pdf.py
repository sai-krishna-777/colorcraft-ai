from fastapi.testclient import TestClient
from PIL import Image

from app.main import app
from app.services import images


def test_creates_pdf(monkeypatch, tmp_path):
    monkeypatch.setattr(images, "IMAGE_DIR", tmp_path)
    Image.new("L", (100, 140), 255).save(tmp_path / ("a" * 32 + ".png"))
    response = TestClient(app).post("/api/pdf/create", json={"ids": ["a" * 32]})
    assert response.content.startswith(b"%PDF")
