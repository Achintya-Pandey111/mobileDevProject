# MilkGuard Calibration Protocol

## Why Calibration Is Essential
Ambient lighting, phone camera white-balance algorithms, and LED forward-voltage variations introduce chromatic bias. In quantitative colorimetry, absolute pixel RGB values are unreliable without reference compensation.

## Standard Calibration Procedure
1. **White Tile / Blank Cuvette Calibration:**
   - Insert a clean optical cuvette filled with raw untreated milk (or a standard 99% diffuse white reflectance tile) into the chamber.
   - Run the Calibration workflow on the MilkGuard mobile app or via `POST /api/calibration`.
   - The system records baseline RGB offsets ($R_0, G_0, B_0$).
2. **Ambient Light Check:**
   - The app verifies that ambient light leak is under 15 lux before accepting calibration.
3. **Validity Period:**
   - Calibrations are marked valid for 24 hours. A warning badge is displayed in the dashboard when recalibration is recommended.
