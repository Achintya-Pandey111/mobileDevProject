export interface CalibrationRecord {
  id: string;
  timestamp: string;
  referenceType: 'white_tile' | 'raw_milk_blank' | 'rgb_sensor_null';
  rOffset: number;
  gOffset: number;
  bOffset: number;
  ambientLux: number;
  isValid: boolean;
  notes?: string;
  expiresAt: string;
}
