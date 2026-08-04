"""
Random Forest model loader and predictor.
Handles loading the trained model + scaler, making predictions.
"""

import joblib
import numpy as np
from pathlib import Path
from typing import Dict, Any, Optional, Tuple

from app.config import settings
from app.core.features import FEATURE_NAMES, features_to_vector


LABEL_ORDER = ["Weak", "Moderate", "Strong"]


class CipherRobustnessModel:
    """Wrapper around the trained scikit-learn Random Forest pipeline."""

    def __init__(self):
        self.model = None
        self.scaler = None
        self._loaded = False

    def load(self, model_path: Optional[Path] = None, scaler_path: Optional[Path] = None) -> bool:
        model_path = model_path or settings.MODEL_PATH
        scaler_path = scaler_path or settings.SCALER_PATH

        if not model_path.exists() or not scaler_path.exists():
            return False

        self.model = joblib.load(model_path)
        self.scaler = joblib.load(scaler_path)
        self._loaded = True
        return True

    @property
    def is_loaded(self) -> bool:
        return self._loaded

    def predict(self, features: Dict[str, float]) -> Dict[str, Any]:
        """
        Run prediction on a feature dictionary.
        Returns:
            {
                "label": "Weak" | "Moderate" | "Strong",
                "confidence": float (0-100),
                "class_probabilities": {"Weak": float, "Moderate": float, "Strong": float}
            }
        """
        if not self._loaded:
            raise RuntimeError("Model not loaded. Run train_model.py first.")

        vector = features_to_vector(features)
        X = np.array(vector).reshape(1, -1)
        X_scaled = self.scaler.transform(X)

        label = self.model.predict(X_scaled)[0]
        proba = self.model.predict_proba(X_scaled)[0]
        classes = list(self.model.classes_)

        class_probs = {cls: round(float(p) * 100, 2) for cls, p in zip(classes, proba)}
        confidence = round(float(max(proba)) * 100, 2)

        return {
            "label": label,
            "confidence": confidence,
            "class_probabilities": class_probs,
        }

    def get_feature_importances(self) -> Dict[str, float]:
        if not self._loaded:
            return {}
        importances = self.model.feature_importances_
        return {name: round(float(imp), 6) for name, imp in zip(FEATURE_NAMES, importances)}


# Global model instance (singleton)
cipher_model = CipherRobustnessModel()
