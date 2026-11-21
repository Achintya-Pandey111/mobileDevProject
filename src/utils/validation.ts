export interface ImageQualityMetrics {
  isValid: boolean;
  brightnessScore: number;
  contrastScore: number;
  glareDetected: boolean;
  blurDetected: boolean;
  warnings: string[];
}

export function validateImageQuality(
  avgR: number,
  avgG: number,
  avgB: number,
  variance: number = 40
): ImageQualityMetrics {
  const warnings: string[] = [];
  const brightness = (avgR + avgG + avgB) / 3.0;

  let glareDetected = false;
  let blurDetected = false;

  // Underexposed
  if (brightness < 40) {
    warnings.push('Under-illuminated chamber detected. Ensure 5500K LED is active.');
  }

  // Saturated / Glare
  if (avgR > 245 || avgG > 245 || avgB > 245) {
    glareDetected = true;
    warnings.push('Specular reflection / glare detected in optical region of interest.');
  }

  // Low contrast
  if (variance < 15) {
    blurDetected = true;
    warnings.push('Low optical contrast. Sample cuvette may be misaligned or out of focus.');
  }

  return {
    isValid: warnings.length === 0,
    brightnessScore: Math.round(brightness),
    contrastScore: Math.round(variance),
    glareDetected,
    blurDetected,
    warnings,
  };
}

export function validateSampleInput(temperature: number): { isValid: boolean; error?: string } {
  if (isNaN(temperature)) {
    return { isValid: false, error: 'Temperature must be a valid number.' };
  }
  if (temperature < 0 || temperature > 60) {
    return { isValid: false, error: 'Incubation temperature must be between 0°C and 60°C.' };
  }
  return { isValid: true };
}
