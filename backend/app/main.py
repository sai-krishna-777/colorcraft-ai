from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.library import router as library
from app.api.pdf import router as pdf
from app.api.routes import router
from app.config import settings
from app.security import check_key

app = FastAPI(title="ColorCraft AI", dependencies=[Depends(check_key)])
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in settings.cors_origins.split(",")],
    allow_methods=["GET", "POST", "DELETE"],
    allow_headers=["Content-Type", "X-Access-Key"],
)
app.include_router(router)
app.include_router(library)
app.include_router(pdf)
