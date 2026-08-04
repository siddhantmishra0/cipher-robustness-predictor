"""
/api/train — Model retraining endpoint.
Accepts a CSV file with features + label columns, retrains the RF model.
"""

import io
import json
from fastapi import APIRouter, UploadFile, File, HTTPException, BackgroundTasks
import pandas as pd
import numpy as np
import joblib
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score,
    f1_score, confusion_matrix, classification_report
)

from app.config import settings
from app.core.features import FEATURE_NAMES
from app.core.model import cipher_model

router = APIRouter()

# Track training state
_training_state = {"status": "idle", "progress": "", "result": None}


@router.post("/train")
async def retrain_model(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(None),
    use_existing: bool = False,
):
    """
    Retrain the model.
    - If file is provided: use the uploaded CSV.
    - If use_existing=True: retrain on existing dataset.csv.
    """
    if _training_state["status"] == "running":
        raise HTTPException(status_code=409, detail="Training already in progress.")

    if file is not None:
        content = await file.read()
        try:
            df = pd.read_csv(io.BytesIO(content))
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Could not parse CSV: {e}")

        # Validate columns
        required_cols = FEATURE_NAMES + ["label"]
        missing = [c for c in required_cols if c not in df.columns]
        if missing:
            raise HTTPException(
                status_code=422,
                detail=f"CSV missing required columns: {missing}. "
                       f"Required: {required_cols}"
            )
        # Save as new dataset
        df.to_csv(settings.DATASET_PATH, index=False)

    elif use_existing:
        if not settings.DATASET_PATH.exists():
            raise HTTPException(status_code=404, detail="No existing dataset found.")
        df = pd.read_csv(settings.DATASET_PATH)
    else:
        # Generate fresh dataset
        from app.core.dataset_generator import generate_dataset, save_dataset
        df = generate_dataset(samples_per_class=settings.SAMPLES_PER_CLASS)
        save_dataset(df, settings.DATASET_PATH)

    # Run training synchronously (for demo; background task in production)
    result = _train_on_df(df)
    return result


def _train_on_df(df: pd.DataFrame) -> dict:
    """Core training logic."""
    X = df[FEATURE_NAMES].values
    y = df["label"].values

    X_train, X_test, y_train, y_test = train_test_split(
        X, y,
        test_size=settings.TEST_SIZE,
        random_state=settings.RANDOM_STATE,
        stratify=y,
    )

    scaler = StandardScaler()
    X_train_s = scaler.fit_transform(X_train)
    X_test_s = scaler.transform(X_test)

    clf = RandomForestClassifier(
        n_estimators=settings.N_ESTIMATORS,
        random_state=settings.RANDOM_STATE,
        n_jobs=-1,
        class_weight="balanced",
    )
    clf.fit(X_train_s, y_train)

    y_pred = clf.predict(X_test_s)
    classes = list(clf.classes_)

    acc = float(accuracy_score(y_test, y_pred))
    prec = float(precision_score(y_test, y_pred, average="macro", zero_division=0))
    rec = float(recall_score(y_test, y_pred, average="macro", zero_division=0))
    f1 = float(f1_score(y_test, y_pred, average="macro", zero_division=0))
    cm = confusion_matrix(y_test, y_pred, labels=classes).tolist()
    report = classification_report(y_test, y_pred, output_dict=True)

    # Save updated model
    joblib.dump(clf, settings.MODEL_PATH)
    joblib.dump(scaler, settings.SCALER_PATH)

    # Reload global model
    cipher_model.load()

    metrics = {
        "accuracy": round(acc, 4),
        "precision": round(prec, 4),
        "recall": round(rec, 4),
        "f1": round(f1, 4),
        "confusion_matrix": cm,
        "classes": classes,
        "class_report": report,
        "dataset_size": len(df),
        "feature_importances": {
            name: round(float(imp), 6)
            for name, imp in zip(FEATURE_NAMES, clf.feature_importances_)
        },
    }

    # Persist metrics
    metrics_path = settings.DATA_DIR / "metrics.json"
    with open(metrics_path, "w") as f:
        json.dump(metrics, f, indent=2)

    return metrics


@router.get("/train/status")
async def training_status():
    return _training_state
