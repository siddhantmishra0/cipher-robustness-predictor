"""
/api/analyze — Main ciphertext analysis endpoint.
Accepts ciphertext as text or file upload.
Returns: features, prediction, insights, feature descriptions.
"""

import io
from fastapi import APIRouter, HTTPException, UploadFile, File, Form
from pydantic import BaseModel
from typing import Optional

from app.core.features import extract_features, FEATURE_DESCRIPTIONS, FEATURE_NAMES
from app.core.model import cipher_model
from app.core.explainer import generate_insights

router = APIRouter()


class AnalyzeRequest(BaseModel):
    ciphertext: str


class AnalyzeResponse(BaseModel):
    ciphertext_preview: str
    ciphertext_length: int
    features: dict
    feature_names_ordered: list
    prediction: dict
    insights: dict
    feature_descriptions: dict


@router.post("/analyze", response_model=AnalyzeResponse)
async def analyze_ciphertext(request: AnalyzeRequest):
    """Analyze ciphertext from JSON body."""
    return _do_analysis(request.ciphertext)


@router.post("/analyze/upload", response_model=AnalyzeResponse)
async def analyze_upload(file: UploadFile = File(...)):
    """Analyze ciphertext from uploaded .txt file."""
    if not file.filename.endswith(".txt"):
        raise HTTPException(status_code=400, detail="Only .txt files are accepted.")
    content = await file.read()
    try:
        ciphertext = content.decode("utf-8")
    except UnicodeDecodeError:
        raise HTTPException(status_code=400, detail="File must be UTF-8 encoded text.")
    return _do_analysis(ciphertext)


def _do_analysis(ciphertext: str) -> dict:
    ciphertext = ciphertext.strip()
    if len(ciphertext) < 10:
        raise HTTPException(
            status_code=422,
            detail="Ciphertext is too short. Please provide at least 10 characters."
        )
    if not cipher_model.is_loaded:
        raise HTTPException(
            status_code=503,
            detail="Model not loaded. Please run train_model.py first."
        )

    features = extract_features(ciphertext)
    prediction = cipher_model.predict(features)
    insights = generate_insights(features, prediction)

    return {
        "ciphertext_preview": ciphertext[:200],
        "ciphertext_length": len(ciphertext),
        "features": features,
        "feature_names_ordered": FEATURE_NAMES,
        "prediction": prediction,
        "insights": insights,
        "feature_descriptions": FEATURE_DESCRIPTIONS,
    }
