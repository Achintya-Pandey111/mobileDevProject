import React, { createContext, useContext, useState, useEffect } from 'react';
import { DeviceStatus, SensorReading } from '@/types/hardware';

interface HardwareContextType {
  device: DeviceStatus;
  isSimulating: boolean;
  setIsSimulating: (sim: boolean) => void;
  connectDevice: (ip: string) => Promise<boolean>;
  disconnectDevice: () => void;
  latestReading: SensorReading;
  refreshReading: () => Promise<SensorReading>;
  isStreaming: boolean;
  setIsStreaming: (stream: boolean) => void;
}

const DEFAULT_READING: SensorReading = {
  timestamp: new Date().toISOString(),
  temperature: 37.0,
  red: 85,
  green: 145,
  blue: 220,
  clear: 450,
  lux: 125,
  colorTemp: 6500,
};

const HardwareContext = createContext<HardwareContextType | undefined>(undefined);

export const HardwareProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isSimulating, setIsSimulating] = useState<boolean>(true);
  const [isStreaming, setIsStreaming] = useState<boolean>(false);
  const [device, setDevice] = useState<DeviceStatus>({
    deviceId: 'ESP32-MG-SIM-01',
    name: 'MilkGuard Optical Chamber (Simulated)',
    ipAddress: '192.168.1.105',
    isConnected: true,
    isSimulated: true,
    firmwareVersion: 'v1.2.0-esp32-idf',
    batteryLevel: 94,
    lastSeen: new Date().toISOString(),
  });

  const [latestReading, setLatestReading] = useState<SensorReading>(DEFAULT_READING);

  useEffect(() => {
    let interval: any;
    if (isStreaming && isSimulating) {
      interval = setInterval(() => {
        setLatestReading((prev) => {
          const deltaB = (Math.random() - 0.48) * 4;
          const newB = Math.max(70, Math.min(240, prev.blue + deltaB));
          return {
            timestamp: new Date().toISOString(),
            temperature: +(37.0 + (Math.random() - 0.5) * 0.4).toFixed(1),
            red: Math.round(prev.red + (Math.random() - 0.5) * 2),
            green: Math.round(prev.green + (Math.random() - 0.5) * 2),
            blue: Math.round(newB),
            clear: Math.round(450 + (Math.random() - 0.5) * 10),
            lux: Math.round(125 + (Math.random() - 0.5) * 5),
            colorTemp: 6450,
          };
        });
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [isStreaming, isSimulating]);

  const connectDevice = async (ip: string) => {
    setDevice((prev) => ({
      ...prev,
      ipAddress: ip,
      isConnected: true,
      lastSeen: new Date().toISOString(),
    }));
    return true;
  };

  const disconnectDevice = () => {
    setDevice((prev) => ({
      ...prev,
      isConnected: false,
    }));
  };

  const refreshReading = async (): Promise<SensorReading> => {
    const reading: SensorReading = {
      timestamp: new Date().toISOString(),
      temperature: 37.1,
      red: 90,
      green: 140,
      blue: 210,
      clear: 440,
      lux: 128,
      colorTemp: 6500,
    };
    setLatestReading(reading);
    return reading;
  };

  return (
    <HardwareContext.Provider
      value={{
        device,
        isSimulating,
        setIsSimulating,
        connectDevice,
        disconnectDevice,
        latestReading,
        refreshReading,
        isStreaming,
        setIsStreaming,
      }}
    >
      {children}
    </HardwareContext.Provider>
  );
};

export const useHardware = () => {
  const context = useContext(HardwareContext);
  if (!context) throw new Error('useHardware must be used within HardwareProvider');
  return context;
};
