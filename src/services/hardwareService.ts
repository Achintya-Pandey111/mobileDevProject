import apiClient from './api';
import { DeviceStatus, SensorReading } from '@/types/hardware';

export const hardwareService = {
  async fetchDevices(): Promise<DeviceStatus[]> {
    try {
      const res = await apiClient.getInstance().get('/api/devices');
      return res.data;
    } catch {
      return [
        {
          deviceId: 'ESP32-MG-01',
          name: 'Optical Cuvette Chamber (Local)',
          ipAddress: '192.168.1.105',
          isConnected: false,
          isSimulated: true,
          firmwareVersion: 'v1.2.0-esp32-idf',
        },
      ];
    }
  },

  async postSensorReading(reading: SensorReading): Promise<{ success: boolean }> {
    const res = await apiClient.getInstance().post('/api/sensor-readings', reading);
    return res.data;
  },
};

export default hardwareService;
