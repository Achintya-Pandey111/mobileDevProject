# MilkGuard Backend API Reference

Base URL: `http://<host>:8000`

### 1. Health & Dashboard
- `GET /api/health`
  - Returns backend status, ML model load state, OpenCV availability, and current server timestamp.
- `GET /api/dashboard`
  - Returns aggregated statistics: total samples, risk breakdown, recent 5 tests, calibration state, active device status.

### 2. Sample Management & Analysis
- `POST /api/analyze`
  - Body: JSON containing sample metadata, RGB, HSV, temperature, milk type.
  - Returns classification: risk category, confidence score, color ratios, warnings, disclaimer.
- `POST /api/analyze-image`
  - Multi-part form: image file + JSON metadata.
  - Returns OpenCV ROI metrics, extracted RGB/HSV, decolorization index, and ML classification.
- `GET /api/samples`
  - Query parameters: `milk_type`, `risk_level`, `search`, `limit`, `offset`.
  - Returns paginated list of analyzed samples.
- `GET /api/samples/{id}`
  - Returns complete sample dossier including full colorimetric data, calibration link, and notes.
- `DELETE /api/samples/{id}`
  - Removes a sample record.

### 3. Analytics & Calibration
- `GET /api/analytics`
  - Returns time-series decolorization trends, temperature correlation, and risk category distributions.
- `POST /api/calibration`
  - Ingests reference blank tile image or sensor baseline.
- `GET /api/calibration`
  - Retrieves active calibration baseline and expiration status.

### 4. Hardware & Devices
- `GET /api/devices`
  - Lists paired or registered ESP32 monitoring devices.
- `POST /api/sensor-readings`
  - Receives live telemetry from ESP32 or simulation harness (RGB, Lux, Temperature).
- `GET /api/model/metrics`
  - Returns model accuracy, precision, recall, F1 score, confusion matrix, and feature importances.
