import apiClient from './api';
import { CalibrationRecord } from '@/types/calibration';

export const calibrationService = {
  async getActiveCalibration(): Promise<CalibrationRecord | null> {
    try {
      const res = await apiClient.getInstance().get('/api/calibration');
      return res.data;
    } catch {
      return null;
    }
  },

  async submitCalibration(record: Partial<CalibrationRecord>): Promise<CalibrationRecord> {
    const res = await apiClient.getInstance().post('/api/calibration', record);
    return res.data;
  },
};

export default calibrationService;
