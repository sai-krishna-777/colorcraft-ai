import base64
import uuid
from pathlib import Path

import httpx
from openai import OpenAI

from app.config import settings

IMAGE_DIR = Path(__file__).resolve().parents[2] / "generated_images"
SIZES = {"portrait": "1024x1536", "landscape": "1536x1024"}
FLUX = "@cf/black-forest-labs/flux-1-schnell"


class ProviderError(Exception):
    pass


def is_configured() -> bool:
    if settings.image_provider == "cloudflare":
        return bool(settings.cloudflare_account_id and settings.cloudflare_api_token)
    return bool(settings.openai_api_key)


def openai_image(prompt: str, orientation: str) -> bytes:
    client = OpenAI(api_key=settings.openai_api_key, timeout=150, max_retries=0)
    result = client.images.generate(model=settings.image_model, prompt=prompt, size=SIZES[orientation])
    return base64.b64decode(result.data[0].b64_json)


def cloudflare_image(prompt: str) -> bytes:
    url = f"https://api.cloudflare.com/client/v4/accounts/{settings.cloudflare_account_id}/ai/run/{FLUX}"
    headers = {"Authorization": f"Bearer {settings.cloudflare_api_token}"}
    try:
        response = httpx.post(url, headers=headers, json={"prompt": prompt[:2048]}, timeout=120)
        response.raise_for_status()
        return base64.b64decode(response.json()["result"]["image"])
    except httpx.HTTPStatusError as error:
        raise ProviderError(f"Cloudflare returned {error.response.status_code}: {error.response.text[:200]}") from error
    except (httpx.HTTPError, KeyError, ValueError) as error:
        raise ProviderError("No usable reply from Cloudflare. Try again.") from error


def generate_image(prompt: str, orientation: str) -> bytes:
    if settings.image_provider == "cloudflare":
        return cloudflare_image(prompt)  # this model makes square images only
    return openai_image(prompt, orientation)


def save_image(data: bytes) -> str:
    IMAGE_DIR.mkdir(exist_ok=True)
    image_id = uuid.uuid4().hex
    (IMAGE_DIR / f"{image_id}.png").write_bytes(data)
    return image_id
