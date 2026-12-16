"""FastAPI application entry point. Owner: Mounika."""

from fastapi import FastAPI

app = FastAPI(title="ContentMind API")


@app.get("/health")
def health_check() -> dict[str, str]:
    return {"status": "ok"}
