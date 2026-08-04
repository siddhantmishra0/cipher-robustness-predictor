"""Health check endpoint."""

from fastapi import APIRouter
from app.config import settings
from app.core.model import cipher_model

router = APIRouter()


@router.get("/health")
async def health():
    return {
        "status": "ok",
        "app": settings.APP_NAME,
        "version": settings.VERSION,
        "model_loaded": cipher_model.is_loaded,
    }
