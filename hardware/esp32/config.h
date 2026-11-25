#ifndef MILKGUARD_CONFIG_H
#define MILKGUARD_CONFIG_H

// ==========================================
// MilkGuard ESP32 Optical Chamber Config
// ==========================================

// Wi-Fi Credentials
#define WIFI_SSID           "MilkGuard_Lab_AP"
#define WIFI_PASSWORD       "MilkGuardPass123"

// Backend Host & Endpoint
#define BACKEND_HOST        "192.168.1.100"
#define BACKEND_PORT        8000
#define TELEMETRY_ENDPOINT  "/api/sensor-readings"

// Pin Definitions
#define PIN_I2C_SDA         21
#define PIN_I2C_SCL         22
#define PIN_ONEWIRE_TEMP    4
#define PIN_CHAMBER_LED     19
#define PIN_STATUS_LED      2

// Sampling Parameters
#define SAMPLING_INTERVAL_MS 2000
#define TCS34725_INTEGRATION_TIME_MS 154
#define TCS34725_GAIN       TCS34725_GAIN_4X

#endif // MILKGUARD_CONFIG_H
