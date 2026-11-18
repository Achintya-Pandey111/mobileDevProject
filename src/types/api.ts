import { SampleAnalysisResult, RiskLevel } from './sample';
import { DeviceStatus, SensorReading } from './hardware';
import { CalibrationRecord } from './calibration';

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface AnalyzeSampleRequest {
  sampleId?: string;
  milkType: string;
  temperature: number;
  incubationMinutes?: number;
  red: number;
  green: number;
  blue: number;
  hue?: number;
  saturation?: number;
  value?: number;
  source?: string;
  notes?: string;
}

export interface AnalyzeSampleResponse {
  sampleId: string;
  timestamp: string;
  milkType: string;
  temperature: number;
  riskCategory: RiskLevel;
  confidenceScore: number;
  colorData: {
    red: number;
    green: number;
    blue: number;
    hue: number;
    saturation: number;
    value: number;
    blueRedRatio: number;
    blueGreenRatio: number;
    decolorizationIndex: number;
  };
  modelInfo: {
    modelName: string;
    version: string;
    algorithm: string;
  };
  warnings: string[];
  isCalibrated: boolean;
  notes?: string;
  source?: string;
  disclaimer: string;
}

export interface DashboardMetrics {
  totalSamples: number;
  riskCounts: {
    low: number;
    moderate: number;
    high: number;
    inconclusive: number;
  };
  isCalibrationValid: boolean;
  activeDevice: DeviceStatus | null;
  recentSamples: SampleAnalysisResult[];
}

export interface AnalyticsData {
  timeSeriesDecolorization: Array<{
    timestamp: string;
    sampleId: string;
    decolorizationIndex: number;
    riskCategory: string;
  }>;
  temperatureVsRisk: Array<{
    temperature: number;
    riskCategory: string;
  }>;
  riskDistribution: {
    low: number;
    moderate: number;
    high: number;
    inconclusive: number;
  };
  milkTypeDistribution: Record<string, number>;
}
