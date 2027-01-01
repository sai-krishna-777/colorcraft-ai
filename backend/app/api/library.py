import uuid
from io import BytesIO
from typing import Annotated

from fastapi import APIRouter, BackgroundTasks, HTTPException, Path, Response
from PIL import Image
from pydantic import BaseModel, Field, StringConstraints

from app.services import cleanup, gallery, images
from app.services.prompt import build_prompt

router = APIRouter(prefix="/api")
Name = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=60, pattern=r"^\w[\w '-]*$")]
ImageId = Annotated[str, Path(pattern="^[0-9a-f]{32}$")]
jobs: dict[str, list[dict]] = {}


class SaveRequest(BaseModel):
    id: str = Field(pattern="^[0-9a-f]{32}$")
    name: Name


class BulkRequest(BaseModel):
    items: list[Name] = Field(min_length=1, max_length=50)


def work(rows: list[dict]) -> None:
    for row in rows:
        row["status"] = "working"
        try:
            prompt = build_prompt(row["name"], "4-6", "cute cartoon", "easy", "portrait")
            data = cleanup.clean(images.generate_image(prompt, "portrait"), "portrait")
            row["id"] = images.save_image(data)
            gallery.save(row["id"], row["name"])
            row["status"] = "done"
        except Exception as error:  # one failure must not stop the batch
            row.update(status="failed", error=str(error)[:200])


@router.post("/generate/bulk")
def bulk(request: BulkRequest, tasks: BackgroundTasks) -> dict[str, str]:
    if not images.is_configured():
        raise HTTPException(503, "Image service is not set up.")
    if any(r["status"] in ("waiting", "working") for rows in jobs.values() for r in rows):
        raise HTTPException(409, "A batch is already running.")
    job_id = uuid.uuid4().hex
    jobs[job_id] = [{"name": n, "status": "waiting"} for n in request.items]
    tasks.add_task(work, jobs[job_id])
    return {"job_id": job_id}


@router.get("/generate/status/{job_id}")
def job_status(job_id: str) -> list[dict]:
    if job_id not in jobs:
        raise HTTPException(404, "Job not found. The server may have restarted.")
    return jobs[job_id]


@router.get("/gallery")
def list_gallery(q: str = "") -> list[dict]:
    return gallery.run("SELECT * FROM gallery WHERE name LIKE ? ORDER BY created DESC", (f"%{q}%",))


@router.post("/gallery/save")
def save(request: SaveRequest) -> dict[str, bool]:
    if not (images.IMAGE_DIR / f"{request.id}.png").is_file():
        raise HTTPException(404, "Image not found.")
    gallery.save(request.id, request.name)
    return {"saved": True}


@router.delete("/gallery/{image_id}")
def delete(image_id: ImageId) -> dict[str, bool]:
    gallery.run("DELETE FROM gallery WHERE id = ?", (image_id,))
    (images.IMAGE_DIR / f"{image_id}.png").unlink(missing_ok=True)
    return {"deleted": True}


@router.get("/images/{image_id}/jpeg")
def jpeg(image_id: ImageId) -> Response:
    path = images.IMAGE_DIR / f"{image_id}.png"
    if not path.is_file():
        raise HTTPException(404, "Image not found.")
    out = BytesIO()
    Image.open(path).convert("L").save(out, "JPEG", quality=95)
    return Response(out.getvalue(), media_type="image/jpeg",
                    headers={"Content-Disposition": "attachment; filename=coloring-page.jpg"})
