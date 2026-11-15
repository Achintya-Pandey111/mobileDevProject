# MilkGuard Testing Guide

## 1. Backend Testing
MilkGuard includes automated pytest suites for API routing, computer vision logic, and machine learning inference.

Run test suite:
```bash
cd backend
python -m pytest tests/ -v
```

Tests include:
- `test_api.py`: Endpoint health checks, sample creation, retrieval, and validation errors.
- `test_cv.py`: OpenCV image decoding, ROI extraction, and color ratio computations.
- `test_ml.py`: Model loading, inference bounds, and confidence score verification.

## 2. Mobile App Testing
- **Expo Go Verification:** Scan the QR code using the Expo Go app on Android or iOS.
- **Android Emulator:** Run `npx expo run:android` or use `a` in the Expo CLI.
- **Network Check:** Test backend connectivity using the Settings screen ping test.
- **Hardware Simulation:** Toggle simulation mode in the Hardware screen to test telemetry flows without an ESP32.
