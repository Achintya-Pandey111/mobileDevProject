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
    def extract_rgb_metrics(roi: np.ndarray, reference_offsets: Tuple[float, float, float] = (0.0, 0.0, 0.0)) -> Dict[str, float]:
        """
        Extract mean and standard deviation of RGB channels.
        Applies white-balance baseline normalization if calibration offsets provided.
        """
        # Convert OpenCV BGR to RGB
        rgb_roi = cv2.cvtColor(roi, cv2.COLOR_BGR2RGB)
        
        mean_r = float(np.mean(rgb_roi[:, :, 0])) - reference_offsets[0]
        mean_g = float(np.mean(rgb_roi[:, :, 1])) - reference_offsets[1]
        mean_b = float(np.mean(rgb_roi[:, :, 2])) - reference_offsets[2]

        # Clamp values to valid [0, 255] range
        mean_r = max(0.0, min(255.0, mean_r))
        mean_g = max(0.0, min(255.0, mean_g))
        mean_b = max(0.0, min(255.0, mean_b))

        std_r = float(np.std(rgb_roi[:, :, 0]))
        std_g = float(np.std(rgb_roi[:, :, 1]))
        std_b = float(np.std(rgb_roi[:, :, 2]))

        eps = 1e-4
        blue_red_ratio = mean_b / (mean_r + eps)
        blue_green_ratio = mean_b / (mean_g + eps)

        return {
            "red": round(mean_r, 2),
            "green": round(mean_g, 2),
            "blue": round(mean_b, 2),
            "std_r": round(std_r, 2),
            "std_g": round(std_g, 2),
            "std_b": round(std_b, 2),
            "blue_red_ratio": round(blue_red_ratio, 3),
            "blue_green_ratio": round(blue_green_ratio, 3),
        }

    @staticmethod
    def extract_hsv_metrics(roi: np.ndarray) -> Dict[str, float]:
        """
        Convert to HSV color space to decouple chromaticity from illumination intensity.
        Returns hue in degrees [0, 360], saturation [0, 1], and value [0, 1].
        """
        hsv_roi = cv2.cvtColor(roi, cv2.COLOR_BGR2HSV)
        
        # OpenCV Hue is [0, 179] -> scale to [0, 360]
        mean_h = float(np.mean(hsv_roi[:, :, 0])) * 2.0
        # OpenCV Saturation and Value are [0, 255] -> scale to [0, 1]
        mean_s = float(np.mean(hsv_roi[:, :, 1])) / 255.0
        mean_v = float(np.mean(hsv_roi[:, :, 2])) / 255.0

        return {
            "hue": round(mean_h, 1),
            "saturation": round(mean_s, 3),
            "value": round(mean_v, 3),
        }

    @staticmethod
    def extract_full_colorimetry(
        roi: np.ndarray,
        reference_offsets: Tuple[float, float, float] = (0.0, 0.0, 0.0)
    ) -> Dict[str, Any]:
        """
        Extract complete multi-spectral and chromatic feature set
        required for the Random Forest MBRT reduction classification model.
        """
        rgb_data = ComputerVisionService.extract_rgb_metrics(roi, reference_offsets)
        hsv_data = ComputerVisionService.extract_hsv_metrics(roi)
        
        r, g, b = rgb_data["red"], rgb_data["green"], rgb_data["blue"]
        total_intensity = r + g + b + 1e-4
        blue_fraction = b / total_intensity
        # Decolorization index increases as blue dye is reduced into colorless leucomethylene blue
        decolorization_index = max(0.0, min(1.0, 1.0 - blue_fraction))

        return {
            **rgb_data,
            **hsv_data,
            "decolorization_index": round(decolorization_index, 3),
        }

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

        if std_brightness < 4:
            warnings.append("LOW_CONTRAST: Potential blur or occlusion detected.")

        is_valid = len(warnings) == 0
        return is_valid, warnings

cv_service = ComputerVisionService()
