# MilkGuard – AI-Powered Rapid Milk Microbial Quality Detection System

[![React Native](https://img.shields.io/badge/React%20Native-Expo%20SDK%2052-teal.svg)](https://reactnative.dev/)
[![FastAPI](https://img.shields.io/badge/Backend-FastAPI%20Python%203.9-009688.svg)](https://fastapi.tiangolo.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Platform](https://img.shields.io/badge/Platform-Android%20%7C%20iOS-green.svg)](https://expo.dev)

> **Important Scientific & Food Safety Disclaimer:**  
> MilkGuard is an **experimental research and screening tool** combining computer vision, IoT sensing, and machine learning. Its classifications are **provisional indicator-change risk estimates** and **do not constitute certified bacterial counts (CFU/mL), official regulatory compliance approvals, or food safety guarantees**. Never consume spoiled or questionable milk based solely on this tool.

---

## 1. Problem Statement & Motivation

Milk is among the most perishable agricultural commodities. Microbial deterioration begins shortly after milking due to ambient contamination and lactic acid bacterial activity, especially under inadequate cold-chain conditions.

The standard reference for dairy acceptance is the **Methylene Blue Reduction Test (MBRT)**. In traditional MBRT, methylene blue dye is added to raw or pasteurized milk and held at 37°C. As actively metabolizing bacteria consume dissolved oxygen, the oxidation-reduction potential drops, reducing the blue dye into colorless leucomethylene blue.
- **Traditional MBRT Limitation:** Requires **4 to 6 hours** of continuous incubation, making real-time farm-gate or intake-dock rejection unfeasible.
- **MilkGuard Solution:** By tracking subtle kinetic color changes (RGB, HSV, decolorization index) in early incubation phases using digital computer vision and TCS34725 IoT spectral sensing paired with a trained Random Forest classification model, MilkGuard provides **rapid preliminary risk estimation in minutes**.

---

## 2. Key System Capabilities

- **Raw & Pasteurized Milk Analysis:** Calibrated risk baselines for raw herd milk and commercially pasteurized milk.
- **Controlled Camera-based ROI Analysis:** Guided optical capture using phone camera or chamber enclosure.
- **Multi-spectral Colorimetry:** High-precision RGB, HSV, chromatic ratios, and MBRT decolorization index extraction.
- **IoT Sensor Integration:** ESP32 micro-controller integration with TCS34725 optical sensor and DS18B20 digital temperature probe.
- **Hardware Simulation Mode:** Full end-to-end testing without physical hardware via synthetic telemetry.
- **Calibration Protocol:** Reference blank calibration against standard milk white tiles to compensate for ambient lighting variations.
- **Smart Packaging Freshness Tracking:** Monitoring visual colorimetric tag indicators on consumer milk containers.
- **Historical Trends & Analytics:** Kinetic decolorization tracking, sample risk distributions, and exportable reports.

---

## 3. High-Level Architecture

```text
               +------------------------------------------------+
               |             MilkGuard Mobile App               |
               |      (React Native + Expo + Expo Router)       |
               +-------+-----------------------------+----------+
                       |                             |
      REST APIs / JSON |            BLE / Wi-Fi HTTP | Telemetry
                       v                             v
+-------------------------------+         +---------------------+
|        FastAPI Backend        |         |  ESP32 IoT Sensor   |
|  - Computer Vision (OpenCV)   |         |  - TCS34725 Color   |
|  - Scikit-learn Random Forest |         |  - DS18B20 Temp     |
|  - SQLAlchemy & SQLite DB     |         |  - Controlled LED   |
+-------------------------------+         +---------------------+
```

---

## 4. Mobile Application Structure

```text
mobileDevProject/
├── app/
│   ├── _layout.tsx              # Root app layout & providers
│   ├── index.tsx                # Splash screen with animated transition
│   ├── onboarding.tsx           # 4-step onboarding flow
│   ├── (tabs)/                  # Main bottom tab navigation
│   │   ├── _layout.tsx
│   │   ├── dashboard.tsx        # Home dashboard with metrics
│   │   ├── history.tsx          # Sample history & filter
│   │   ├── analytics.tsx        # Interactive charts & trends
│   │   └── settings.tsx         # Backend URL, notifications, config
│   ├── sample/
│   │   ├── new.tsx              # Sample registration form
│   │   ├── camera.tsx           # Camera with chamber positioning guides
│   │   ├── result.tsx           # Provisional risk analysis screen
│   │   └── [id].tsx             # Detailed sample view
│   ├── hardware/index.tsx       # IoT connection & live telemetry
│   ├── calibration/index.tsx    # White-reference optical calibration
│   └── packaging/index.tsx      # Smart packaging freshness monitor
├── src/
│   ├── components/              # UI components, camera guides, charts
│   ├── constants/               # Colors, endpoints, sample types
│   ├── context/                 # App, Hardware & Calibration contexts
│   ├── hooks/                   # Camera, analysis, and network hooks
│   ├── services/                # Axios API services, local storage
│   ├── types/                   # TypeScript interfaces
│   └── utils/                   # Colorimetry math, validation, PDF/sharing
├── backend/                     # Python FastAPI server
├── ml/                          # Synthetic dataset generator, training, model
├── hardware/                    # ESP32 C++ firmware, wiring schematics, BOM
└── docs/                        # Complete technical documentation
```

---

## 5. Quick Start Guide

### Prerequisites
- **Node.js**: v18+ (v24 supported)
- **Python**: 3.9+ with `pip`
- **Expo Go** app on your physical Android/iOS phone OR Android Studio Emulator

### A. Starting the FastAPI Backend
```bash
# Navigate to backend directory
cd backend

# Create and activate a virtual environment
python3 -m venv venv
source venv/bin/activate   # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run initial database seed and train baseline ML model
python ../ml/dataset/generate_synthetic_dataset.py
python ../ml/train.py

# Launch FastAPI server
python run.py
# Server starts at http://0.0.0.0:8000 (Swagger docs at /docs)
```

### B. Starting the Expo Mobile App
```bash
# In the project root
npm install

# Start the Expo development server
npx expo start
```
- **Android Physical Phone:** Ensure your phone and development machine are on the same Wi-Fi network. Set the backend URL in the MilkGuard Settings screen to `http://<YOUR_COMPUTER_LOCAL_IP>:8000`.
- **Android Emulator:** Set the backend URL to `http://10.0.2.2:8000`.

---

## 6. Testing & Quality Verification

Run backend unit tests:
```bash
cd backend
pytest tests/
```

---

## 7. License & Credits

Developed as an open-source academic and industrial prototype for rapid dairy quality screening.
Released under the MIT License.
