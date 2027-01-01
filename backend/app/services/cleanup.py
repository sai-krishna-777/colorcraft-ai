from io import BytesIO

from PIL import Image, ImageOps


def clean(data: bytes, orientation: str) -> bytes:
    """Pure black and white, centred on an A4 page at 200 dpi."""
    page = (1654, 2339) if orientation == "portrait" else (2339, 1654)
    art = ImageOps.autocontrast(Image.open(BytesIO(data)).convert("L"))
    art = ImageOps.contain(art, (page[0] - 160, page[1] - 160), Image.LANCZOS)
    canvas = Image.new("L", page, 255)
    canvas.paste(art, ((page[0] - art.width) // 2, (page[1] - art.height) // 2))
    out = BytesIO()
    canvas.point(lambda p: 255 if p > 160 else 0).save(out, "PNG", dpi=(200, 200))
    return out.getvalue()
