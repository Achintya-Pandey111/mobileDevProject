export type MilkType = 'raw_cow' | 'raw_buffalo' | 'pasteurized_toned' | 'pasteurized_full_cream' | 'experimental_dairy';

export type RiskLevel = 'low' | 'moderate' | 'high' | 'inconclusive';

export interface ColorMeasurements {
  red: number;
  green: number;
  blue: number;
  hue: number;
  saturation: number;
  value: number;
  blueRedRatio: number;
  blueGreenRatio: number;
  decolorizationIndex: number;
}

export interface SampleAnalysisResult {
  sampleId: string;
  timestamp: string;
  milkType: MilkType;
  temperature: number;
  riskCategory: RiskLevel;
  confidenceScore: number;
  colorData: ColorMeasurements;
  imageUri?: string;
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

export interface SampleFilterOptions {
  milkType?: string;
  riskLevel?: string;
  searchQuery?: string;
  sortBy?: 'date_desc' | 'date_asc' | 'risk_desc';
}
