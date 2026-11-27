import json
from pathlib import Path
from typing import Dict, Any, Tuple
import joblib
import numpy as np
from app.core.config import settings

FEATURE_NAMES = [
    "red_norm",
    "green_norm",
    "blue_norm",
    "hue",
    "saturation",
    "value",
    "blue_red_ratio",
    "blue_green_ratio",
    "decolorization_index",
    "temperature",
    "milk_type_encoded",
]

class MachineLearningService:
    def __init__(self):
        self.model = None
        self.scaler = None
        self.metadata = None
        self.load_model()

    def load_model(self):
        try:
            if settings.ML_MODEL_PATH.exists() and settings.SCALER_PATH.exists():
                self.model = joblib.load(settings.ML_MODEL_PATH)
                self.scaler = joblib.load(settings.SCALER_PATH)
                if settings.METADATA_PATH.exists():
                    with open(settings.METADATA_PATH, "r") as f:
                        self.metadata = json.load(f)
                print("✅ ML model and scaler loaded successfully.")
            else:
                print("⚠️ ML model artifacts not found; fallback heuristic classifier will be used.")
        except Exception as e:
            print(f"❌ Failed to load ML model: {e}")
            self.model = None

    def predict(self, features: Dict[str, Any]) -> Tuple[str, float]:
        """
        Run inference on feature vector.
        Returns predicted risk category and confidence score.
        """
        # Encode milk type: 0 for raw, 1 for pasteurized/processed
        milk_type_str = str(features.get("milk_type", "raw_cow")).lower()
        milk_type_encoded = 0 if "raw" in milk_type_str else 1

        r = float(features.get("red", 80.0))
        g = float(features.get("green", 130.0))
        b = float(features.get("blue", 210.0))
        temp = float(features.get("temperature", 37.0))

        # Color metrics
        total = r + g + b + 1e-4
        r_norm = r / 255.0
        g_norm = g / 255.0
        b_norm = b / 255.0
        br_ratio = b / (r + 1e-4)
        bg_ratio = b / (g + 1e-4)
        di = 1.0 - (b / total)

        hue = float(features.get("hue", 210.0))
        sat = float(features.get("saturation", 0.6))
        val = float(features.get("value", 0.8))

        feature_vector = np.array([[
            r_norm,
            g_norm,
            b_norm,
            hue,
            sat,
            val,
            br_ratio,
            bg_ratio,
            di,
            temp,
            milk_type_encoded,
        ]])

        # Optical Glare & Saturation screening
        if r >= 245 and g >= 245 and b >= 245:
            return "inconclusive", 0.95

        if self.model is not None and self.scaler is not None:
            try:
                scaled = self.scaler.transform(feature_vector)
                pred_class = self.model.predict(scaled)[0]
                probas = self.model.predict_proba(scaled)[0]
                confidence = float(np.max(probas))
                return str(pred_class), round(confidence, 3)
            except Exception as e:
                print(f"ML inference error: {e}. Using optical fallback.")

        # Optical Heuristic Fallback
        if r > 240 and g > 240 and b > 240:
            return "inconclusive", 0.70
        elif di < 0.52 and br_ratio > 2.0:
            return "low", 0.92
        elif di > 0.65:
            return "high", 0.91
        else:
            return "moderate", 0.85

ml_service = MachineLearningService()
