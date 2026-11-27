import pytest
from app.services.ml_service import ml_service

def test_ml_service_prediction_low_risk():
    features = {
        "red": 75.0,
        "green": 135.0,
        "blue": 225.0,
        "temperature": 37.0,
        "milk_type": "raw_cow",
    }
    pred_class, confidence = ml_service.predict(features)
    assert pred_class in ["low", "moderate", "high", "inconclusive"]
    assert confidence > 0.50
    assert pred_class == "low"

def test_ml_service_prediction_high_risk():
    features = {
        "red": 220.0,
        "green": 215.0,
        "blue": 180.0,
        "temperature": 37.0,
        "milk_type": "raw_cow",
    }
    pred_class, confidence = ml_service.predict(features)
    assert pred_class == "high"
    assert confidence > 0.70

def test_ml_service_glare_inconclusive():
    features = {
        "red": 250.0,
        "green": 250.0,
        "blue": 250.0,
        "temperature": 37.0,
        "milk_type": "raw_cow",
    }
    pred_class, confidence = ml_service.predict(features)
    assert pred_class == "inconclusive"
