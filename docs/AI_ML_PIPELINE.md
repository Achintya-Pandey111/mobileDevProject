# MilkGuard AI / ML Pipeline

## 1. Objective
Predict preliminary microbial quality risk categories based on multi-spectral color changes during methylene blue reduction, sample temperature, and milk type.

## 2. Feature Vector
- `red_normalized`: Normalized R channel value [0.0 - 1.0]
- `green_normalized`: Normalized G channel value [0.0 - 1.0]
- `blue_normalized`: Normalized B channel value [0.0 - 1.0]
- `hue`: HSV Hue [0.0 - 360.0]
- `saturation`: HSV Saturation [0.0 - 1.0]
- `value`: HSV Value/Brightness [0.0 - 1.0]
- `blue_red_ratio`: $B / (R + \epsilon)$
- `blue_green_ratio`: $B / (G + \epsilon)$
- `decolorization_index`: $1.0 - (B / (R + G + B + \epsilon))$
- `temperature`: Milk sample incubation temperature in Celsius
- `milk_type_encoded`: 0 for Raw Milk, 1 for Pasteurized Milk
- `incubation_minutes`: Duration in minutes since dye inoculation

## 3. Provisional Classification Categories
- **Low observed indicator-change risk:** Indicator remains predominantly blue; high microbial stability observed.
- **Moderate observed indicator-change risk:** Partial reduction detected; intermediate bacterial activity suspected.
- **High observed indicator-change risk:** Rapid decolorization to milky white/pale tint; high metabolic reduction.
- **Inconclusive:** Optical readings deviate from expected physical manifolds or ambient glare detected.

## 4. Model Architecture & Persistence
- Primary Model: Scikit-learn `RandomForestClassifier` with balanced class weights, 150 estimators, and max depth of 12.
- Data scaling: `StandardScaler` fitted on training features.
- Saved using `joblib` inside `ml/models/`.
- Training pipeline handles synthetic laboratory data calibrated against Indian standard dairy reduction benchmarks (IS 1479).
