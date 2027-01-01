import logging
import time
from collections import deque

from fastapi import APIRouter, HTTPException
from fastapi import Path as PathParam
from fastapi.responses import FileResponse
from openai import OpenAIError

from app.config import settings
from app.schemas.generate import GenerateRequest
from app.services import cleanup, images
from app.services.prompt import build_prompt

router = APIRouter(prefix="/api")
log = logging.getLogger(__name__)
recent: deque[float] = deque()


@router.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@router.get("/settings/status")
def status() -> dict[str, bool]:
    configured = images.is_configured()
    return {"api_key_configured": configured, "generation_available": configured}


@router.post("/generate")
def generate(request: GenerateRequest) -> dict[str, str]:
    if not images.is_configured():
        raise HTTPException(503, "Add your image service keys to backend/.env and restart.")
    now = time.monotonic()
    while recent and now - recent[0] > 60:
        recent.popleft()
    if len(recent) >= 5:
        raise HTTPException(429, "Limit is 5 images a minute. Please wait.")
    recent.append(now)
    prompt = build_prompt(**request.model_dump())
    try:
        data = cleanup.clean(images.generate_image(prompt, request.orientation), request.orientation)
    except (OpenAIError, images.ProviderError) as error:
        log.exception("Image generation failed")
        reason = getattr(error, "message", str(error))
        raise HTTPException(502, f"Image service error: {reason}") from error
    return {"id": images.save_image(data), "prompt": prompt}


@router.get("/images/{image_id}")
def get_image(image_id: str = PathParam(pattern="^[0-9a-f]{32}$")) -> FileResponse:
    path = images.IMAGE_DIR / f"{image_id}.png"
    if not path.is_file():
        raise HTTPException(404, "Image not found.")
    return FileResponse(path, media_type="image/jpeg" if path.read_bytes()[:2] == b"\xff\xd8" else "image/png")
