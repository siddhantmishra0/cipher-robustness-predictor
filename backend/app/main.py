"""
FastAPI application entry point.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.config import settings
from app.db.database import init_db
from app.core.model import cipher_model
from app.api import health, analyze, dataset, train


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup + shutdown lifecycle."""
    # Initialize database
    await init_db()

    # Load model
    loaded = cipher_model.load()
    if loaded:
        print(f"[OK] Model loaded from {settings.MODEL_PATH}")
    else:
        print(
            "[WARN] Model not found. Run `python train_model.py` to train the model.\n"
            "       The /api/analyze endpoint will return 503 until the model is loaded."
        )

    yield
    # Shutdown (nothing to clean up)


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.VERSION,
    description="API for predicting ciphertext robustness using Machine Learning.",
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(health.router, prefix="/api", tags=["health"])
app.include_router(analyze.router, prefix="/api", tags=["analyze"])
app.include_router(dataset.router, prefix="/api", tags=["dataset"])
app.include_router(train.router, prefix="/api", tags=["train"])


@app.get("/")
async def root():
    return {
        "message": f"Welcome to {settings.APP_NAME} v{settings.VERSION}",
        "docs": "/docs",
        "redoc": "/redoc",
    }
