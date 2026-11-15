# MilkGuard IoT Hardware Architecture & Assembly Guide

## 1. System Overview
MilkGuard supports direct colorimetric and thermal logging via a portable 3D-printable optical chamber containing an ESP32 micro-controller, a TCS34725 color sensor with IR filter, a DS18B20 digital temperature probe, and a regulated 5500K LED light source.

## 2. Component Pin Mapping

| Peripheral | Component Pin | ESP32 GPIO | Description |
|---|---|---|---|
| TCS34725 Color Sensor | SDA | GPIO 21 | I2C Data |
| TCS34725 Color Sensor | SCL | GPIO 22 | I2C Clock |
| TCS34725 Color Sensor | VIN | 3.3V | Power Supply |
| TCS34725 Color Sensor | GND | GND | Ground |
| TCS34725 Color Sensor | LED | GPIO 19 | Chamber Illumination Control |
| DS18B20 Temp Probe | DQ (Data) | GPIO 4 | 1-Wire Bus (with 4.7kΩ pull-up) |
| DS18B20 Temp Probe | VDD | 3.3V / 5V | Power |
| DS18B20 Temp Probe | GND | GND | Ground |
| Status Indicator | Onboard LED | GPIO 2 | Wi-Fi / Sampling Heartbeat |

## 3. Bill of Materials (BOM) & Estimated Cost in INR

| Item | Component Description | Quantity | Est. Price (INR) |
|---|---|---|---|
| 1 | ESP32 NodeMCU ESP-WROOM-32 Development Board | 1 | ₹450 |
| 2 | Adafruit/Compatible TCS34725 RGB + Clear Color Sensor | 1 | ₹380 |
| 3 | DS18B20 Waterproof Digital Temperature Probe | 1 | ₹180 |
| 4 | 4.7kΩ Pull-up Resistor for 1-Wire Bus | 1 | ₹5 |
| 5 | Neutral White 5500K High-CRI LED Illumination Ring | 1 | ₹120 |
| 6 | 0.96-inch I2C OLED Display (SSD1306, Optional) | 1 | ₹250 |
| 7 | Custom 3D Printed Chamber & Cuvette Holder (PLA) | 1 | ₹350 |
| 8 | Optical Polystyrene Cuvettes (Pack of 10) | 1 | ₹150 |
| 9 | Breadboard / Custom PCB & Jumper Wires | 1 | ₹120 |
| 10 | USB-C Power Adapter (5V, 2A) | 1 | ₹250 |
| **Total** | **Complete Portable Field Unit** | | **₹2,255 INR** |

## 4. Operation Modes
1. **Live Hardware Mode:** ESP32 connects to local Wi-Fi and streams measurements directly to the FastAPI backend or mobile app.
2. **Simulation Mode:** The software suite provides synthetic telemetry mimicking progressive MBRT decolorization kinetics at 37°C.
