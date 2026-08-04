"""
Training script: Generates dataset → trains Random Forest → saves model + scaler.
Run this once before starting the API server.
"""

import sys
import json
from pathlib import Path

# Make sure backend/ is on path
sys.path.insert(0, str(Path(__file__).resolve().parent))

import numpy as np
import pandas as pd
import joblib
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score,
    confusion_matrix, classification_report
)

from app.config import settings
from app.core.features import FEATURE_NAMES
from app.core.dataset_generator import generate_dataset, save_dataset


def train(samples_per_class: int = None, force_regen: bool = False):
    samples_per_class = samples_per_class or settings.SAMPLES_PER_CLASS
    settings.DATA_DIR.mkdir(parents=True, exist_ok=True)

    # ── 1. Dataset ────────────────────────────────────────────────────────
    if settings.DATASET_PATH.exists() and not force_regen:
        print(f"Loading existing dataset from {settings.DATASET_PATH}...")
        df = pd.read_csv(settings.DATASET_PATH)
    else:
        print(f"Generating new dataset ({samples_per_class} samples/class)...")
        df = generate_dataset(samples_per_class=samples_per_class)
        save_dataset(df, settings.DATASET_PATH)

    print(f"\nDataset shape: {df.shape}")
    print(f"Class distribution:\n{df['label'].value_counts()}\n")

    # ── 2. Prepare features ───────────────────────────────────────────────
    X = df[FEATURE_NAMES].values
    y = df["label"].values

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=settings.TEST_SIZE,
        random_state=settings.RANDOM_STATE, stratify=y
    )

    # ── 3. Scale ──────────────────────────────────────────────────────────
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)

    # ── 4. Train Random Forest ────────────────────────────────────────────
    print(f"Training Random Forest (n_estimators={settings.N_ESTIMATORS})...")
    clf = RandomForestClassifier(
        n_estimators=settings.N_ESTIMATORS,
        max_depth=None,
        min_samples_split=2,
        min_samples_leaf=1,
        random_state=settings.RANDOM_STATE,
        n_jobs=-1,
        class_weight="balanced",
    )
    clf.fit(X_train_scaled, y_train)

    # ── 5. Evaluate ───────────────────────────────────────────────────────
    y_pred = clf.predict(X_test_scaled)

    acc = accuracy_score(y_test, y_pred)
    prec = precision_score(y_test, y_pred, average="macro", zero_division=0)
    rec = recall_score(y_test, y_pred, average="macro", zero_division=0)
    f1 = f1_score(y_test, y_pred, average="macro", zero_division=0)
    cm = confusion_matrix(y_test, y_pred, labels=clf.classes_).tolist()
    report = classification_report(y_test, y_pred, output_dict=True)

    print("\n" + "=" * 50)
    print(f"  Accuracy:  {acc:.4f} ({acc*100:.2f}%)")
    print(f"  Precision: {prec:.4f}")
    print(f"  Recall:    {rec:.4f}")
    print(f"  F1 Score:  {f1:.4f}")
    print("=" * 50)
    print(f"\nClassification Report:\n{classification_report(y_test, y_pred)}")

    # Cross-validation
    cv_scores = cross_val_score(clf, scaler.transform(X), y, cv=5, scoring="accuracy")
    print(f"\n5-Fold CV Accuracy: {cv_scores.mean():.4f} +/- {cv_scores.std():.4f}")

    # ── 6. Save FIRST ─────────────────────────────────────────────────────
    joblib.dump(clf, settings.MODEL_PATH)
    joblib.dump(scaler, settings.SCALER_PATH)
    print(f"\nModel saved to {settings.MODEL_PATH}")
    print(f"Scaler saved to {settings.SCALER_PATH}")

    print("\nFeature Importances:")
    for name, imp in sorted(zip(FEATURE_NAMES, clf.feature_importances_), key=lambda x: -x[1]):
        bar = "#" * int(imp * 50)
        print(f"  {name:<30} {imp:.4f}  {bar}")

    # Save metrics as JSON for API
    metrics = {
        "accuracy": round(acc, 4),
        "precision": round(prec, 4),
        "recall": round(rec, 4),
        "f1": round(f1, 4),
        "confusion_matrix": cm,
        "classes": list(clf.classes_),
        "class_report": report,
        "cv_mean": round(float(cv_scores.mean()), 4),
        "cv_std": round(float(cv_scores.std()), 4),
        "dataset_size": len(df),
        "feature_importances": {
            name: round(float(imp), 6)
            for name, imp in zip(FEATURE_NAMES, clf.feature_importances_)
        },
    }
    metrics_path = settings.DATA_DIR / "metrics.json"
    with open(metrics_path, "w") as f:
        json.dump(metrics, f, indent=2)
    print(f"Metrics saved to {metrics_path}")

    return metrics


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description="Train the Cipher Robustness RF model")
    parser.add_argument("--samples", type=int, default=None, help="Samples per class")
    parser.add_argument("--regen", action="store_true", help="Force dataset regeneration")
    args = parser.parse_args()
    train(samples_per_class=args.samples, force_regen=args.regen)
