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
MilkGuard/
├── app/                         # Expo Router screens
│   ├── _layout.tsx              # Root navigation stack & state providers
│   ├── index.tsx                # Branded animated splash screen
│   ├── onboarding.tsx           # 4-step interactive onboarding with skip
│   ├── (tabs)/                  # Main bottom tab bar
│   │   ├── _layout.tsx
│   │   ├── dashboard.tsx        # Home dashboard with lab stats & quick start
│   │   ├── history.tsx          # Sample record browser, search & risk filters
│   │   ├── analytics.tsx        # Responsive SVG charts & decolorization trends
│   │   └── settings.tsx         # Backend URL switcher, ping test & preferences
│   ├── sample/
│   │   ├── new.tsx              # Sample registration & method selector
│   │   ├── camera.tsx           # Controlled chamber camera capture with ROI guides
│   │   ├── result.tsx           # Provisional risk analysis dossier & sharing
│   │   └── [id].tsx             # Detailed sample dossier with delete confirmation
│   ├── hardware/index.tsx       # Real-time IoT sensor telemetry & simulation toggle
│   ├── calibration/index.tsx    # 3-step optical white-tile baseline wizard
│   └── packaging/index.tsx      # Smart packaging freshness tag monitor
├── src/
│   ├── components/              # UI widgets, camera guides, responsive charts
│   ├── constants/               # Theme colors, endpoints, risk levels
│   ├── context/                 # App, Hardware, and Calibration state providers
│   ├── hooks/                   # useCamera, useImagePicker, useSampleAnalysis
│   ├── services/                # Axios API layer (sampleService, hardwareService)
│   ├── types/                   # TypeScript schemas for samples and telemetry
│   └── utils/                   # Colorimetry math, validation, PDF/sharing helpers
├── backend/                     # Python FastAPI REST server
│   ├── app/
│   │   ├── api/routes/          # Endpoints (/analyze, /samples, /hardware)
│   │   ├── core/                # Database engine & environment config
│   │   ├── models/              # SQLAlchemy SQLite models
│   │   └── services/            # OpenCV & Scikit-learn ML inference services
│   ├── data/                    # Database seeds & initial records
│   ├── tests/                   # Pytest test suite (11 tests passing)
│   └── run.py                   # Server launcher (0.0.0.0:8000)
├── ml/                          # Machine Learning Pipeline
│   ├── dataset/                 # Synthetic MBRT dataset generator (1800 samples)
│   ├── train.py                 # Random Forest training with 5-fold CV
│   ├── evaluate.py              # Precision, Recall, F1, and Confusion Matrix
│   └── models/                  # Saved .joblib model & feature scaler
├── hardware/                    # IoT Embedded System
│   ├── esp32/                   # Arduino C++ firmware for ESP32 + TCS34725
│   ├── simulation/              # Standalone virtual ESP32 Python simulator
│   ├── schematics/              # Circuit diagram & pinout
│   └── BOM.md                   # Bill of Materials (Total: ₹2,255 INR)
└── docs/                        # Complete technical documentation suite
```

---

## 5. Step-by-Step Execution & Run Commands

### A. Environment Setup
```bash
# Clone the repository
git clone https://github.com/Achintya-Pandey111/mobileDevProject.git
cd mobileDevProject
```

### B. Python FastAPI Backend & ML Pipeline
```bash
# 1. Navigate to backend directory
cd backend

# 2. Create and activate Python virtual environment
python3 -m venv venv
source venv/bin/activate        # On Windows: venv\Scripts\activate

# 3. Install backend dependencies
pip install -r requirements.txt

# 4. Generate synthetic MBRT training dataset (1800 samples)
python ../ml/dataset/generate_synthetic_dataset.py

# 5. Train Random Forest model and save joblib artifacts
python ../ml/train.py

# 6. Evaluate model metrics (Accuracy, F1, Confusion Matrix)
python ../ml/evaluate.py

# 7. Seed SQLite database with baseline sample dossiers
python data/seed.py

# 8. Run unit test suite (100% passing)
pytest tests/ -v

# 9. Start FastAPI backend server
python run.py
# Server running at http://0.0.0.0:8000 (Swagger docs at http://localhost:8000/docs)
```

### C. React Native Expo Mobile Application
```bash
# In the project root (open a new terminal)
npm install

# Verify TypeScript compilation
npx tsc --noEmit

# Start Expo development server
npx expo start
```

### D. Testing on Mobile Devices

#### 1. Android Emulator
1. Launch Android Studio Emulator (API 33+ recommended).
2. Press `a` in the Expo terminal to launch on Android.
3. In MilkGuard **Settings**, verify backend URL is set to `http://10.0.2.2:8000`.
4. Tap **Ping Test** to confirm connectivity.

#### 2. Physical Android Device (Over Local Wi-Fi)
1. Install **Expo Go** from Google Play Store on your Android phone.
2. Ensure your phone and development computer are connected to the same Wi-Fi network.
3. Find your computer's local IP address (`ipconfig` on Windows or `ifconfig` / `ip route` on Mac/Linux, e.g. `192.168.1.100`).
4. In the MilkGuard **Settings** tab, update the backend URL to `http://192.168.1.100:8000`.
5. Tap **Ping Test** to verify live communication.

#### 3. Hardware Simulation (Without Physical ESP32)
```bash
# Run the virtual ESP32 simulator in a separate terminal:
cd hardware/simulation
python3 esp32_simulator.py http://localhost:8000/api/sensor-readings
```
In the app, navigate to **IoT Telemetry** (`app/hardware/index.tsx`) and observe live streaming RGB, temperature, and decolorization index updates.

#### 4. Flashing Physical ESP32 Firmware
1. Open `hardware/esp32/MilkGuard_ESP32_Firmware.ino` in the Arduino IDE.
2. Install required libraries: `Adafruit TCS34725`, `OneWire`, `DallasTemperature`.
3. Update `config.h` with your local Wi-Fi SSID, password, and backend server IP.
4. Connect ESP32 via USB and flash at 115200 baud.

---

## 6. Bill of Materials (BOM) & Estimated Cost

| Component | Part Description | Qty | Cost (INR) |
|---|---|---|---|
| ESP32 NodeMCU-32S | Microcontroller with Wi-Fi/BLE | 1 | ₹450 |
| TCS34725 RGB + Clear | Multi-spectral color sensor | 1 | ₹380 |
| DS18B20 Waterproof Probe | Digital temperature sensor | 1 | ₹180 |
| 4.7kΩ Resistor | 1-Wire bus pull-up | 1 | ₹5 |
| High-CRI 5500K LED Ring | Chamber illumination source | 1 | ₹120 |
| 3D Printed Optical Chamber | Light-tight cuvette enclosure | 1 | ₹350 |
| Optical Cuvettes (Pack of 10) | Standard 10mm path length | 1 | ₹150 |
| Prototyping Board & Wiring | Connectors & PCB | 1 | ₹120 |
| 5V 2A USB Power Supply | Regulated wall adapter | 1 | ₹250 |
| **Total Assembly Cost** | **Portable Field Unit** | | **₹2,255 INR** |

---

## 7. Model Metrics & Evaluation

Evaluated on held-out test split (360 samples):
- **Accuracy:** 99.17%
- **Macro Precision:** 98.99%
- **Macro Recall:** 99.39%
- **Macro F1 Score:** 99.19%
- **Weighted F1 Score:** 99.17%

---

## 8. Limitations & Scope for Future Work

1. **Experimental Nature:** Classifications estimate the speed of methylene blue dye decolorization; they are not direct colony-forming unit (CFU/mL) enumerations.
2. **Ambient Light Dependency:** Accurate colorimetry requires a controlled dark chamber or reference white calibration.
3. **Specific Packaging Chemistry:** Smart packaging tag tracking requires calibrated chemical indicators and cannot interpret arbitrary package graphics.
4. **Future Scope:** Expanding the model to multi-spectral NIR sensors, integrating BLE GATT profiles for offline field sync, and clinical validation across diverse regional dairy cooperatives.

---

## 9. License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.
