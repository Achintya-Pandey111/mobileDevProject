"""
MilkGuard ML Pipeline: Evaluation Engine
=======================================
Computes comprehensive validation metrics on held-out test data:
Accuracy, Precision, Recall, F1 score, Confusion Matrix, and Per-Class metrics.
"""

import json
from pathlib import Path
import joblib
import numpy as np
import pandas as pd
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    confusion_matrix,
    classification_report,
)
from sklearn.model_selection import train_test_split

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

def evaluate_model():
    base_dir = Path(__file__).resolve().parent
    dataset_path = base_dir / "dataset" / "milk_mbrt_dataset.csv"
    model_path = base_dir / "models" / "milkguard_rf_model.joblib"
    scaler_path = base_dir / "models" / "feature_scaler.joblib"
    report_path = base_dir / "models" / "evaluation_report.json"

    print("Loading test data and persisted model artifacts...")
    df = pd.read_csv(dataset_path)
    clf = joblib.load(model_path)
    scaler = joblib.load(scaler_path)

    X = df[FEATURE_COLUMNS]
    y = df[TARGET_COLUMN]

    # Replicate stratified split with seed 42 to obtain exact test set
    _, X_test, _, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    X_test_scaled = scaler.transform(X_test)
    y_pred = clf.predict(X_test_scaled)
    y_proba = clf.predict_proba(X_test_scaled)

    acc = float(accuracy_score(y_test, y_pred))
    prec_macro = float(precision_score(y_test, y_pred, average="macro", zero_division=0))
    rec_macro = float(recall_score(y_test, y_pred, average="macro", zero_division=0))
    f1_macro = float(f1_score(y_test, y_pred, average="macro", zero_division=0))

    prec_weighted = float(precision_score(y_test, y_pred, average="weighted", zero_division=0))
    rec_weighted = float(recall_score(y_test, y_pred, average="weighted", zero_division=0))
    f1_weighted = float(f1_score(y_test, y_pred, average="weighted", zero_division=0))

    cm = confusion_matrix(y_test, y_pred, labels=clf.classes_).tolist()
    report_dict = classification_report(y_test, y_pred, output_dict=True, zero_division=0)

    evaluation = {
        "dataset_samples": len(df),
        "test_samples": len(y_test),
        "classes": list(clf.classes_),
        "accuracy": round(acc, 4),
        "macro_metrics": {
            "precision": round(prec_macro, 4),
            "recall": round(rec_macro, 4),
            "f1_score": round(f1_macro, 4),
        },
        "weighted_metrics": {
            "precision": round(prec_weighted, 4),
            "recall": round(rec_weighted, 4),
            "f1_score": round(f1_weighted, 4),
        },
        "confusion_matrix": cm,
        "per_class_metrics": {
            c: {
                "precision": round(report_dict[c]["precision"], 4),
                "recall": round(report_dict[c]["recall"], 4),
                "f1_score": round(report_dict[c]["f1-score"], 4),
                "support": int(report_dict[c]["support"]),
            }
            for c in clf.classes_
            if c in report_dict
        },
        "dataset_nature": "synthetic_laboratory_calibration",
        "scientific_disclaimer": "Metrics evaluated on synthetic validation data. Field clinical validation required before commercial adoption."
    }

    with open(report_path, "w") as f:
        json.dump(evaluation, f, indent=2)

    print("\n====== ML MODEL EVALUATION RESULTS ======")
    print(f"Accuracy:           {acc * 100:.2f}%")
    print(f"Macro Precision:    {prec_macro * 100:.2f}%")
    print(f"Macro Recall:       {rec_macro * 100:.2f}%")
    print(f"Macro F1 Score:     {f1_macro * 100:.2f}%")
    print(f"Weighted F1 Score:  {f1_weighted * 100:.2f}%")
    print("\nConfusion Matrix:")
    print(np.array(cm))
    print(f"\nReport written to: {report_path}")

    return evaluation

if __name__ == "__main__":
    evaluate_model()
