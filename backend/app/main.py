"""FastAPI application entry point. Owner: Mounika."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine
import app.models  # noqa: F401 - models register avvadaniki
from app.routes import brands, campaigns, generate

if engine is not None:
    Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="ContentMind API",
    description="AI Marketing & Content Strategy Backend",
    version="1.0.0",
)

# Frontend nundi vache requests ni browser block cheyakunda CORS setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# API routes ni main server ki link chesthunnam
app.include_router(brands.router)
app.include_router(campaigns.router)
app.include_router(generate.router)


@app.get("/health")
def health_check() -> dict[str, str]:
    return {"status": "ok"}