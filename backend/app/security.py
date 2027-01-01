import secrets

from fastapi import HTTPException, Request

from app.config import settings


def check_key(request: Request) -> None:
    """When APP_ACCESS_KEY is set, creating and deleting need it."""
    expected = settings.app_access_key
    given = request.headers.get("x-access-key", "")
    if expected and request.method in ("POST", "DELETE") and not secrets.compare_digest(given.encode(), expected.encode()):
        raise HTTPException(401, "Enter the correct access key on the Settings page.")
