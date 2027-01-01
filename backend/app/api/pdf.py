from io import BytesIO
from typing import Annotated, Literal

from fastapi import APIRouter, HTTPException, Response
from pydantic import BaseModel, Field, StringConstraints
from reportlab.lib.pagesizes import A4, LETTER, landscape
from reportlab.lib.units import mm
from reportlab.lib.utils import simpleSplit
from reportlab.pdfgen import canvas

from app.services import images

router = APIRouter(prefix="/api")
ImageId = Annotated[str, StringConstraints(pattern="^[0-9a-f]{32}$")]


class BookRequest(BaseModel):
    ids: list[ImageId] = Field(min_length=1, max_length=50)
    title: str = Field(default="My Coloring Book", max_length=80)
    creator: str = Field(default="", max_length=80)
    paper: Literal["a4", "letter"] = "a4"
    orientation: Literal["portrait", "landscape"] = "portrait"
    cover: bool = True
    page_numbers: bool = True


@router.post("/pdf/create")
def create(book: BookRequest) -> Response:
    paths = [images.IMAGE_DIR / f"{i}.png" for i in book.ids]
    if not all(p.is_file() for p in paths):
        raise HTTPException(404, "A page image is missing. Remove it and try again.")
    size = A4 if book.paper == "a4" else LETTER
    width, height = landscape(size) if book.orientation == "landscape" else size
    out = BytesIO()
    pdf = canvas.Canvas(out, pagesize=(width, height))
    pdf.setTitle(book.title)
    if book.cover:
        pdf.setFont("Helvetica-Bold", 32)
        y = height * 0.65
        for line in simpleSplit(book.title, "Helvetica-Bold", 32, width - 40 * mm):
            pdf.drawCentredString(width / 2, y, line)
            y -= 40
        if book.creator:
            pdf.setFont("Helvetica", 14)
            pdf.drawCentredString(width / 2, 30 * mm, f"Created by {book.creator}")
        pdf.showPage()
    for number, path in enumerate(paths, 1):
        pdf.drawImage(str(path), 10 * mm, 15 * mm, width - 20 * mm, height - 25 * mm,
                      preserveAspectRatio=True, anchor="c")
        if book.page_numbers:
            pdf.setFont("Helvetica", 10)
            pdf.drawCentredString(width / 2, 8 * mm, str(number))
        pdf.showPage()
    pdf.save()
    return Response(out.getvalue(), media_type="application/pdf")
