"""FastAPI application entry point. Owner: Mounika."""

import os

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine
import app.models  # noqa: F401 - models register avvadaniki
from app.routes import auth, brands, campaigns, generate, memory

if engine is not None:
    Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="ContentMind API",
    description="AI Marketing & Content Strategy Backend",
    version="1.0.0",
)

# Env nundi allowed frontend origins read chesi CORS configure chesthunnam
raw_origins = os.getenv(
    "ALLOWED_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173",
)
allowed_origins = [
    origin.strip().rstrip("/")
    for origin in raw_origins.split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Basic security headers prathi API response ki add chesthunnam
@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("X-Frame-Options", "DENY")
    response.headers.setdefault(
        "Referrer-Policy", "strict-origin-when-cross-origin"
    )
    response.headers.setdefault(
        "Permissions-Policy", "camera=(), microphone=(), geolocation=()"
    )
    return response


# API routes ni main server ki link chesthunnam
app.include_router(auth.router)
app.include_router(brands.router)
app.include_router(campaigns.router)
app.include_router(generate.router)
app.include_router(memory.router)


@app.get("/health")
def health_check() -> dict[str, str]:
    return {"status": "ok"}