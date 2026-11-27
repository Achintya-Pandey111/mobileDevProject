import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health_check():
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["ml_inference_ready"] is True

def test_dashboard_endpoint():
    response = client.get("/api/dashboard")
    assert response.status_code == 200
    data = response.json()
    assert "totalSamples" in data
    assert "riskCounts" in data
    assert data["totalSamples"] >= 4

def test_analyze_sample():
    payload = {
        "sampleId": "MG-TEST-001",
        "milkType": "raw_cow",
        "temperature": 37.0,
        "red": 75.0,
        "green": 135.0,
        "blue": 225.0,
        "source": "Automated Unit Test",
    }
    response = client.post("/api/analyze", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["sampleId"] == "MG-TEST-001"
    assert data["riskCategory"] in ["low", "moderate", "high", "inconclusive"]
    assert "confidenceScore" in data
    assert "decolorizationIndex" in data["colorData"]

def test_sensor_readings():
    payload = {
        "device_id": "ESP32-MG-SIM-01",
        "temperature": 37.1,
        "red": 80.0,
        "green": 135.0,
        "blue": 220.0,
        "clear": 450.0,
        "lux": 125.0,
    }
    response = client.post("/api/sensor-readings", json=payload)
    assert response.status_code == 200
    assert response.json()["success"] is True

def test_model_metrics():
    response = client.get("/api/model/metrics")
    assert response.status_code == 200
    data = response.json()
    assert "accuracy" in data
    assert data["accuracy"] > 0.85
