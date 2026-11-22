"""
MilkGuard ML Pipeline: Synthetic MBRT Dataset Generator
======================================================
NOTE: This script generates a synthetic research dataset modeling
Methylene Blue Reduction Test (MBRT) decolorization kinetics across
raw milk, pasteurized milk, and experimental dairy conditions.

This dataset is explicitly labeled as SYNTHETIC for prototyping and
methodology validation. It does not replace empirical laboratory testing.
"""

import os
import numpy as np
import pandas as pd
from pathlib import Path

def generate_milk_mbrt_dataset(num_samples: int = 1500, random_state: int = 42) -> pd.DataFrame:
    np.random.seed(random_state)
    records = []

    for i in range(num_samples):
        # Sample metadata
        milk_type = np.random.choice(
            ["raw_cow", "raw_buffalo", "pasteurized_toned", "pasteurized_full_cream"],
            p=[0.35, 0.25, 0.25, 0.15]
        )
        milk_type_encoded = 0 if "raw" in milk_type else 1
        
        # Incubation temperature in Celsius (nominal standard 37°C, range 35-39°C)
        temp = np.random.normal(37.0, 0.8)
        
        # Determine latent microbial activity level
        # In raw milk, microbial counts are higher than pasteurized
        if milk_type_encoded == 0:
            risk_choice = np.random.choice(["low", "moderate", "high", "inconclusive"], p=[0.35, 0.35, 0.25, 0.05])
        else:
            risk_choice = np.random.choice(["low", "moderate", "high", "inconclusive"], p=[0.70, 0.20, 0.08, 0.02])

        # Colorimetry generation based on MBRT reduction state
        if risk_choice == "low":
            # Unreduced dye: deep cyan-blue
            red = np.random.normal(75, 12)
            green = np.random.normal(135, 15)
            blue = np.random.normal(225, 14)
        elif risk_choice == "moderate":
            # Partial reduction: lavender-gray/pale blue
            red = np.random.normal(135, 16)
            green = np.random.normal(170, 16)
            blue = np.random.normal(190, 16)
        elif risk_choice == "high":
            # Fully reduced: white to faint yellowish cream
            red = np.random.normal(215, 14)
            green = np.random.normal(215, 14)
            blue = np.random.normal(185, 15)
        else:
            # Inconclusive / glare / optical anomalies
            red = np.random.normal(248, 5)
            green = np.random.normal(248, 5)
            blue = np.random.normal(248, 5)

        # Clip RGB to valid [0, 255]
        r = float(np.clip(red, 10, 255))
        g = float(np.clip(green, 10, 255))
        b = float(np.clip(blue, 10, 255))

        # Normalized RGB
        total = r + g + b + 1e-4
        r_norm = r / 255.0
        g_norm = g / 255.0
        b_norm = b / 255.0

        # Color ratios
        br_ratio = b / (r + 1e-4)
        bg_ratio = b / (g + 1e-4)
        decolorization_index = 1.0 - (b / total)

        # Approximate HSV calculation
        c_max = max(r_norm, g_norm, b_norm)
        c_min = min(r_norm, g_norm, b_norm)
        delta = c_max - c_min

        if delta == 0:
            hue = 0.0
        elif c_max == r_norm:
            hue = (60 * ((g_norm - b_norm) / delta) + 360) % 360
        elif c_max == g_norm:
            hue = (60 * ((b_norm - r_norm) / delta) + 120) % 360
        else:
            hue = (60 * ((r_norm - g_norm) / delta) + 240) % 360

        saturation = 0.0 if c_max == 0 else (delta / c_max)
        value = c_max

        records.append({
            "sample_index": i,
            "milk_type": milk_type,
            "milk_type_encoded": milk_type_encoded,
            "temperature": round(temp, 2),
            "red": round(r, 2),
            "green": round(g, 2),
            "blue": round(b, 2),
            "red_norm": round(r_norm, 4),
            "green_norm": round(g_norm, 4),
            "blue_norm": round(b_norm, 4),
            "hue": round(hue, 2),
            "saturation": round(saturation, 4),
            "value": round(value, 4),
            "blue_red_ratio": round(br_ratio, 3),
            "blue_green_ratio": round(bg_ratio, 3),
            "decolorization_index": round(decolorization_index, 4),
            "risk_category": risk_choice,
            "dataset_origin": "synthetic_laboratory_simulation"
        })

    df = pd.DataFrame(records)
    return df

if __name__ == "__main__":
    out_dir = Path(__file__).resolve().parent
    out_dir.mkdir(parents=True, exist_ok=True)
    out_path = out_dir / "milk_mbrt_dataset.csv"

    print("Generating synthetic MBRT laboratory dataset...")
    df = generate_milk_mbrt_dataset(num_samples=1800)
    df.to_csv(out_path, index=False)
    print(f"✅ Generated {len(df)} samples saved to: {out_path}")
    print("\nClass Distribution:")
    print(df["risk_category"].value_counts(normalize=True))
