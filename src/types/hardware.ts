export interface SensorReading {
  timestamp: string;
  temperature: number;
  red: number;
  green: number;
  blue: number;
  clear: number;
  lux: number;
  colorTemp: number;
}

export interface DeviceStatus {
  deviceId: string;
  name: string;
  ipAddress: string;
  isConnected: boolean;
  isSimulated: boolean;
  batteryLevel?: number;
  firmwareVersion: string;
  lastSeen?: string;
  readings?: SensorReading;
}
