# Computer Vision & Colorimetry Pipeline

## 1. Controlled Optical Capture
The computer vision pipeline processes images of milk cuvettes or test chambers:
1. **Quality Screening:** Evaluates brightness histograms to detect underexposure or severe specular glare.
2. **Region of Interest (ROI) Extraction:** Isolates the center 40% sample zone or detects the cuvette contour to avoid edge refraction artifacts.
3. **Color Space Transforms:**
   - Converts standard sRGB to normalized float RGB.
   - Converts RGB to HSV (Hue, Saturation, Value) to isolate chromaticity from illumination intensity.
4. **Decolorization Index (DI):**
   $$DI = 1.0 - \frac{B}{R + G + B}$$
   During methylene blue reduction, the sample transitions from intense cyan-blue (low DI) to creamy milk-white (high DI).
5. **Lighting Normalization:** Offsets color channel drifts using reference white baseline values captured during calibration.
