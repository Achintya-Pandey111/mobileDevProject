"""
MilkGuard Virtual Hardware Simulator
====================================
Simulates an ESP32-based optical chamber streaming live telemetry
(TCS34725 multi-spectral RGB + Lux and DS18B20 1-Wire temperature)
to the MilkGuard FastAPI backend.

Kinetic Model:
Models progressive methylene blue reduction at 37°C where blue intensity
attenuates from initial vibrant cyan (R:75, G:135, B:225) to reduced creamy white
(R:215, G:215, B:185) over simulated time.
"""

import time
import requests
import random
import sys

DEFAULT_BACKEND_URL = "http://localhost:8000/api/sensor-readings"

def run_simulation(backend_url: str = DEFAULT_BACKEND_URL, interval: float = 2.0):
    print(f"🤖 Starting MilkGuard ESP32 Simulator")
    print(f"📡 Target endpoint: {backend_url}")
    print(f"⏱️ Transmission interval: {interval}s")
    print("-------------------------------------------------------")

    # Initial oxidized state
    red = 78.0
    green = 136.0
    blue = 224.0
    temperature = 37.0
    clear = 445
    lux = 125

    step = 0
    try:
        while True:
            step += 1

            # Kinetics: progressive decolorization
            # Blue drops, Red and Green increase slightly as milk opacity dominates
            if blue > 185.0:
                blue -= random.uniform(0.3, 0.9)
                red += random.uniform(0.2, 0.7)
                green += random.uniform(0.2, 0.6)

            # Thermal noise
            current_temp = round(temperature + random.uniform(-0.15, 0.15), 2)
            current_lux = int(lux + random.uniform(-3, 3))

            payload = {
                "device_id": "ESP32-MG-SIM-01",
                "temperature": current_temp,
                "red": round(red, 1),
                "green": round(green, 1),
                "blue": round(blue, 1),
                "clear": clear + random.randint(-5, 5),
                "lux": current_lux,
            }

            try:
                res = requests.post(backend_url, json=payload, timeout=2.0)
                status = res.status_code
            except Exception as e:
                status = f"Err: {str(e)[:30]}"

            di = 1.0 - (blue / (red + green + blue))
            print(f"[{step:04d}] Sent Telemetry: Temp={current_temp}°C | RGB=({red:.0f},{green:.0f},{blue:.0f}) | DI={di:.3f} | HTTP {status}")

            time.sleep(interval)
    except KeyboardInterrupt:
        print("\n🛑 Simulation terminated by user.")

if __name__ == "__main__":
    url = sys.argv[1] if len(sys.argv) > 1 else DEFAULT_BACKEND_URL
    run_simulation(url)
