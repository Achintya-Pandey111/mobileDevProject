# MilkGuard Hardware Wiring & Schematic Diagram

```
                 +-----------------------------------+
                 |         ESP32 NodeMCU             |
                 |                                   |
                 | 3V3 ------------------------ VDD  |
                 | GND ------------------------ GND  |
                 |                                   |
                 | GPIO 21 (SDA) -------------- SDA  | ----> [ TCS34725 Color Sensor ]
                 | GPIO 22 (SCL) -------------- SCL  |
                 | GPIO 19 -------------------- LED  |
                 |                                   |
                 | GPIO 4 --------------------- DQ   | ----> [ DS18B20 Temp Sensor ]
                 |        |                          |       (With 4.7k pull-up to 3V3)
                 |       [4.7k]                      |
                 |        |                          |
                 | 3V3 ---+                          |
                 |                                   |
                 | GPIO 2 -------------------- LED   | ----> [ Onboard Status Indicator ]
                 +-----------------------------------+
```

### Optical Chamber Construction
1. **Light Enclosure:** 3D printed opaque black PLA / PETG cylinder with a standard 10mm x 10mm optical cuvette holder.
2. **Illumination:** High-CRI 5500K Neutral White LED ring positioned 20mm above the cuvette with a diffuser plate to eliminate specular reflections.
3. **Sensor Placement:** TCS34725 sensor mounted perpendicular (90°) to the optical axis through an IR-blocking baffle.
4. **Thermal Probe:** Waterproof stainless-steel DS18B20 probe inserted into the incubator heating block or cuvette jacket.
