import numpy as np
import cv2
import pytest
from app.services.cv_service import cv_service

def test_roi_extraction():
    # Synthetic test image 200x200
    img = np.zeros((200, 200, 3), dtype=np.uint8)
    img[:, :] = (200, 100, 50)  # BGR

    roi, bbox = cv_service.extract_sample_roi(img, roi_fraction=0.4)
    assert roi.shape[0] == 80
    assert roi.shape[1] == 80
    assert bbox["original_width"] == 200

def test_colorimetry_extraction():
    # Pure blue image (BGR: 255, 0, 0 -> RGB: 0, 0, 255)
    img = np.zeros((100, 100, 3), dtype=np.uint8)
    img[:, :] = (220, 130, 80) # BGR: B=220, G=130, R=80

    colorimetry = cv_service.extract_full_colorimetry(img)
    assert colorimetry["red"] == 80.0
    assert colorimetry["green"] == 130.0
    assert colorimetry["blue"] == 220.0
    assert colorimetry["decolorization_index"] < 0.55
    assert colorimetry["blue_red_ratio"] > 2.0

def test_quality_checks():
    # Overexposed saturated image
    overexposed = np.full((100, 100, 3), 250, dtype=np.uint8)
    is_valid, warnings = cv_service.check_quality(overexposed)
    assert any("OVEREXPOSED" in w for w in warnings)

    # Normal illuminated image
    normal = np.full((100, 100, 3), 130, dtype=np.uint8)
    # Add minor noise so std > 8
    noise = np.random.randint(-15, 15, (100, 100, 3), dtype=np.int16)
    normal = np.clip(normal.astype(np.int16) + noise, 0, 255).astype(np.uint8)
    is_valid, warnings = cv_service.check_quality(normal)
    assert is_valid is True
