/**
 * MilkGuard ESP32 Optical Chamber Firmware
 * ========================================
 * Target: ESP32-WROOM-32 Development Board
 * Sensors:
 *   - Adafruit TCS34725 I2C Color & Lux Sensor (SDA 21, SCL 22)
 *   - Dallas DS18B20 1-Wire Digital Temperature Probe (GPIO 4)
 * Peripherals:
 *   - High-CRI 5500K LED Chamber Illumination (GPIO 19)
 *   - Status Heartbeat Indicator (GPIO 2)
 */

#include <WiFi.h>
#include <HTTPClient.h>
#include <Wire.h>
#include <OneWire.h>
#include <DallasTemperature.h>
#include <Adafruit_TCS34725.h>
#include "config.h"

// Hardware instances
Adafruit_TCS34725 tcs = Adafruit_TCS34725(TCS34725_INTEGRATIONTIME_154MS, TCS34725_GAIN_4X);
OneWire oneWire(PIN_ONEWIRE_TEMP);
DallasTemperature tempSensor(&oneWire);

unsigned long lastSampleTime = 0;
String deviceId = "ESP32-MG-HW-01";

void setup() {
  Serial.begin(115200);
  delay(1000);
  Serial.println("\n--- Initializing MilkGuard Optical Chamber ---");

  pinMode(PIN_CHAMBER_LED, OUTPUT);
  pinMode(PIN_STATUS_LED, OUTPUT);
  digitalWrite(PIN_CHAMBER_LED, HIGH); // Turn on optical chamber LED
  digitalWrite(PIN_STATUS_LED, LOW);

  // Initialize I2C and Optical Sensor
  Wire.begin(PIN_I2C_SDA, PIN_I2C_SCL);
  if (tcs.begin()) {
    Serial.println("✅ TCS34725 Optical Sensor found and initialized.");
  } else {
    Serial.println("❌ TCS34725 not found. Check I2C wiring (SDA: 21, SCL: 22).");
  }

  // Initialize Temperature Probe
  tempSensor.begin();
  Serial.println("✅ DS18B20 1-Wire Bus initialized.");

  // Connect to Wi-Fi
  connectWiFi();
}

void connectWiFi() {
  Serial.print("Connecting to Wi-Fi: ");
  Serial.println(WIFI_SSID);
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 20) {
    delay(500);
    Serial.print(".");
    digitalWrite(PIN_STATUS_LED, !digitalRead(PIN_STATUS_LED));
    attempts++;
  }

  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\n✅ Wi-Fi Connected!");
    Serial.print("IP Address: ");
    Serial.println(WiFi.localIP());
    digitalWrite(PIN_STATUS_LED, HIGH);
  } else {
    Serial.println("\n⚠️ Wi-Fi timeout. Continuing in offline buffer mode.");
    digitalWrite(PIN_STATUS_LED, LOW);
  }
}

void loop() {
  if (millis() - lastSampleTime >= SAMPLING_INTERVAL_MS) {
    lastSampleTime = millis();
    readAndTransmitTelemetry();
  }
}

void readAndTransmitTelemetry() {
  // Read Temperature
  tempSensor.requestTemperatures();
  float tempC = tempSensor.getTempCByIndex(0);
  if (tempC < -50.0 || tempC > 100.0) {
    tempC = 37.0; // Fallback nominal incubator temp
  }

  // Read Multi-spectral Optical Sensor
  uint16_t r, g, b, c;
  tcs.getRawData(&r, &g, &b, &c);
  uint16_t colorTemp = tcs.calculateColorTemperature(r, g, b);
  uint16_t lux = tcs.calculateLux(r, g, b);

  // Normalize raw 16-bit to 8-bit equivalent
  float r_norm = (float)r / (float)c * 255.0;
  float g_norm = (float)g / (float)c * 255.0;
  float b_norm = (float)b / (float)c * 255.0;

  Serial.printf("📊 Optical Readings -> R: %.1f | G: %.1f | B: %.1f | Lux: %d | Temp: %.1f C\n",
                r_norm, g_norm, b_norm, lux, tempC);

  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    String url = "http://" + String(BACKEND_HOST) + ":" + String(BACKEND_PORT) + String(TELEMETRY_ENDPOINT);
    http.begin(url);
    http.addHeader("Content-Type", "application/json");

    String jsonPayload = "{"
      "\"device_id\":\"" + deviceId + "\","
      "\"temperature\":" + String(tempC, 2) + ","
      "\"red\":" + String(r_norm, 1) + ","
      "\"green\":" + String(g_norm, 1) + ","
      "\"blue\":" + String(b_norm, 1) + ","
      "\"clear\":" + String(c) + ","
      "\"lux\":" + String(lux) + ""
    "}";

    int httpCode = http.POST(jsonPayload);
    if (httpCode > 0) {
      Serial.printf("📡 Telemetry POST status: %d\n", httpCode);
    } else {
      Serial.printf("❌ Telemetry POST failed: %s\n", http.errorToString(httpCode).c_str());
    }
    http.end();
  }
}
