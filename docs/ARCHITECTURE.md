# MilkGuard System Architecture

## Overview
MilkGuard is an end-to-end multi-tier system engineered for rapid preliminary screening of milk microbiological quality.

```
+-------------------------------------------------------------------+
|                           Client Tier                             |
|  - React Native + Expo SDK 52                                      |
|  - Expo Router (File-based navigation)                            |
|  - NativeWind / Tailwind styling                                  |
|  - Expo Camera & Image Picker                                     |
|  - State: React Context + AsyncStorage                            |
+---------------------------------+---------------------------------+
                                  |
               REST API over HTTP | (Configurable IP / 10.0.2.2)
                                  v
+-------------------------------------------------------------------+
|                           Backend Tier                            |
|  - Python FastAPI (Asynchronous REST API)                         |
|  - SQLAlchemy ORM with SQLite DB                                  |
|  - OpenCV Image Processing Service                                |
|  - Scikit-learn Random Forest Inference Service                   |
|  - Telemetry & Calibration Ingestion Engine                       |
+---------------------------------+---------------------------------+
                                  ^
                 Wi-Fi HTTP / BLE | (Direct or Simulated)
                                  |
+---------------------------------+---------------------------------+
|                         Hardware Tier                             |
|  - Espressif ESP32 NodeMCU                                        |
|  - AMS TCS34725 RGB + Clear Spectral Optical Sensor               |
|  - Dallas DS18B20 1-Wire Waterproof Temperature Probe            |
|  - Controlled 5500K High-CRI LED Sample Chamber                   |
|  - Virtual ESP32 Hardware Simulator Engine                        |
+-------------------------------------------------------------------+
```

## Security & Network Considerations
- Android 9+ enforces cleartext HTTP restrictions; our application provides explicit configuration guides and uses local IP networking suitable for dairy testing labs.
- No sensitive personal health information is captured; sample logs are isolated to the testing operator's SQLite database.
