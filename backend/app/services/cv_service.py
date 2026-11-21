import cv2
import numpy as np
from typing import Tuple, Dict, Any, List

class ComputerVisionService:
    @staticmethod
    def decode_image(image_bytes: bytes) -> np.ndarray:
        """Decode image byte array into an OpenCV BGR numpy array."""
        np_arr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
        if img is None:
            raise ValueError("Failed to decode image from provided byte stream.")
        return img

    @staticmethod
    def extract_sample_roi(image: np.ndarray, roi_fraction: float = 0.4) -> Tuple[np.ndarray, Dict[str, int]]:
        """
        Extract the central Region of Interest (ROI) from the cuvette chamber.
        Default central 40% of dimensions eliminates chamber edge reflections.
        """
        h, w = image.shape[:2]
        crop_w = int(w * roi_fraction)
        crop_h = int(h * roi_fraction)
        
        start_x = max(0, (w - crop_w) // 2)
        start_y = max(0, (h - crop_h) // 2)
        
        roi = image[start_y:start_y + crop_h, start_x:start_x + crop_w]
        
        bbox = {
            "start_x": start_x,
            "start_y": start_y,
            "width": crop_w,
            "height": crop_h,
            "original_width": w,
            "original_height": h,
        }
        return roi, bbox

    @staticmethod
    def preprocess_image(roi: np.ndarray) -> np.ndarray:
        """
        Apply Gaussian smoothing to filter sensor thermal noise
        while preserving chromatic gradient integrity.
        """
        smoothed = cv2.GaussianBlur(roi, (5, 5), 0)
        return smoothed

    @staticmethod
    def check_quality(roi: np.ndarray) -> Tuple[bool, List[str]]:
        """Validate illumination and specular reflections."""
        warnings = []
        gray = cv2.cvtColor(roi, cv2.COLOR_BGR2GRAY)
        mean_brightness = float(np.mean(gray))
        std_brightness = float(np.std(gray))

        if mean_brightness < 40:
            warnings.append("UNDEREXPOSED_CHAMBER: Mean optical illumination below threshold.")
        elif mean_brightness > 240:
            warnings.append("OVEREXPOSED_GLARE: Saturation detected in optical region.")

        if std_brightness < 8:
            warnings.append("LOW_CONTRAST: Potential blur or occlusion detected.")

        is_valid = len(warnings) == 0
        return is_valid, warnings

cv_service = ComputerVisionService()
