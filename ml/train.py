"""
MilkGuard ML Pipeline: Training Engine
=====================================
Trains a RandomForestClassifier on multi-spectral optical MBRT features
to classify milk samples into provisional indicator-change risk categories.
"""

import json
import os
import joblib
import numpy as np
import pandas as pd
from pathlib import Path
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import StandardScaler

FEATURE_COLUMNS = [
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

TARGET_COLUMN = "risk_category"

def train_model():
    base_dir = Path(__file__).resolve().parent
    dataset_path = base_dir / "dataset" / "milk_mbrt_dataset.csv"
    models_dir = base_dir / "models"
    models_dir.mkdir(parents=True, exist_ok=True)

    if not dataset_path.exists():
        raise FileNotFoundError(f"Dataset not found at {dataset_path}. Run generate_synthetic_dataset.py first.")

    print(f"Loading dataset from: {dataset_path}")
    df = pd.read_csv(dataset_path)

    X = df[FEATURE_COLUMNS]
    y = df[TARGET_COLUMN]

    # Stratified Train/Test Split
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    print(f"Training samples: {len(X_train)} | Test samples: {len(X_test)}")

    # Feature Scaling
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)

    # Model Configuration
    clf = RandomForestClassifier(
        n_estimators=150,
        max_depth=12,
        min_samples_split=4,
        min_samples_leaf=2,
        class_weight="balanced",
        random_state=42,
        n_jobs=-1,
    )

    print("Fitting Random Forest classifier...")
    clf.fit(X_train_scaled, y_train)

    # 5-fold cross validation score
    cv_scores = cross_val_score(clf, X_train_scaled, y_train, cv=5)
    mean_cv = float(np.mean(cv_scores))
    print(f"5-Fold Cross-Validation Accuracy: {mean_cv:.4f} (±{np.std(cv_scores):.4f})")

    # Feature Importances
    importances = {
        feat: round(float(imp), 4)
        for feat, imp in zip(FEATURE_COLUMNS, clf.feature_importances_)
    }
    # Sort descending
    sorted_importances = dict(sorted(importances.items(), key=lambda item: item[1], reverse=True))

    # Persistence
    model_path = models_dir / "milkguard_rf_model.joblib"
    scaler_path = models_dir / "feature_scaler.joblib"
    metadata_path = models_dir / "model_metadata.json"

    joblib.dump(clf, model_path)
    joblib.dump(scaler, scaler_path)

    metadata = {
        "model_name": "MilkGuard-RandomForest",
        "version": "1.0.0",
        "algorithm": "RandomForestClassifier",
        "n_estimators": 150,
        "features": FEATURE_COLUMNS,
        "classes": list(clf.classes_),
        "cv_accuracy": round(mean_cv, 4),
        "feature_importances": sorted_importances,
        "training_data_type": "synthetic_laboratory_calibrated",
        "disclaimer": "Provisional indicator-change risk screening model. Not certified CFU/mL counts."
    }

    with open(metadata_path, "w") as f:
        json.dump(metadata, f, indent=2)

    print(f"✅ Model saved to: {model_path}")
    print(f"✅ Scaler saved to: {scaler_path}")
    print(f"✅ Metadata saved to: {metadata_path}")

    return clf, scaler, metadata

if __name__ == "__main__":
    train_model()
