"""
/api/dataset — Dataset statistics endpoint.
Returns class distribution, cipher distribution, feature correlations, and metadata.
"""

import json
from pathlib import Path
from fastapi import APIRouter, HTTPException
import pandas as pd
import numpy as np

from app.config import settings
from app.core.features import FEATURE_NAMES

router = APIRouter()


@router.get("/dataset")
async def get_dataset_stats():
    """Return statistics about the training dataset."""
    if not settings.DATASET_PATH.exists():
        raise HTTPException(
            status_code=404,
            detail="Dataset not found. Run train_model.py to generate it."
        )

    df = pd.read_csv(settings.DATASET_PATH)

    # Class distribution
    class_dist = df["label"].value_counts().to_dict()

    # Cipher distribution
    cipher_dist = df["cipher"].value_counts().to_dict()

    # Feature statistics per class
    feature_stats = {}
    for label in df["label"].unique():
        subset = df[df["label"] == label][FEATURE_NAMES]
        feature_stats[label] = {
            col: {
                "mean": round(float(subset[col].mean()), 6),
                "std": round(float(subset[col].std()), 6),
                "min": round(float(subset[col].min()), 6),
                "max": round(float(subset[col].max()), 6),
            }
            for col in FEATURE_NAMES
        }

    # Feature correlation matrix
    corr = df[FEATURE_NAMES].corr().round(4)
    correlation_matrix = {
        "features": FEATURE_NAMES,
        "matrix": corr.values.tolist(),
    }

    # Feature means per cipher for radar chart
    radar_data = []
    for cipher_name in df["cipher"].unique():
        subset = df[df["cipher"] == cipher_name][FEATURE_NAMES]
        means = subset.mean().to_dict()
        radar_data.append({"cipher": cipher_name, **{k: round(v, 6) for k, v in means.items()}})

    # Load model metrics if available
    metrics = {}
    metrics_path = settings.DATA_DIR / "metrics.json"
    if metrics_path.exists():
        with open(metrics_path) as f:
            metrics = json.load(f)

    return {
        "dataset_size": len(df),
        "num_features": len(FEATURE_NAMES),
        "feature_names": FEATURE_NAMES,
        "class_distribution": class_dist,
        "cipher_distribution": cipher_dist,
        "feature_stats_per_class": feature_stats,
        "correlation_matrix": correlation_matrix,
        "radar_data": radar_data,
        "model_metrics": metrics,
    }


@router.get("/dataset/sample")
async def get_dataset_sample(n: int = 20, label: str = None):
    """Return a sample of dataset rows, optionally filtered by label."""
    if not settings.DATASET_PATH.exists():
        raise HTTPException(status_code=404, detail="Dataset not found.")
    df = pd.read_csv(settings.DATASET_PATH)
    if label:
        df = df[df["label"] == label]
    sample = df.sample(min(n, len(df))).to_dict(orient="records")
    return {"sample": sample, "total_rows": len(df)}
