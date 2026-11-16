import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CalibrationRecord } from '@/types/calibration';

interface CalibrationContextType {
  activeCalibration: CalibrationRecord | null;
  saveCalibration: (record: CalibrationRecord) => Promise<void>;
  isCalibrationValid: boolean;
  clearCalibration: () => Promise<void>;
}

const STORAGE_KEY_CALIBRATION = '@milkguard_active_calibration';

const CalibrationContext = createContext<CalibrationContextType | undefined>(undefined);

export const CalibrationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeCalibration, setActiveCalibration] = useState<CalibrationRecord | null>(null);

  useEffect(() => {
    loadCalibration();
  }, []);

  const loadCalibration = async () => {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY_CALIBRATION);
      if (data) {
        const parsed: CalibrationRecord = JSON.parse(data);
        const expires = new Date(parsed.expiresAt).getTime();
        const now = Date.now();
        if (expires > now) {
          setActiveCalibration(parsed);
        } else {
          setActiveCalibration({ ...parsed, isValid: false });
        }
      }
    } catch (e) {
      console.warn('Failed to load calibration:', e);
    }
  };

  const saveCalibration = async (record: CalibrationRecord) => {
    setActiveCalibration(record);
    await AsyncStorage.setItem(STORAGE_KEY_CALIBRATION, JSON.stringify(record));
  };

  const clearCalibration = async () => {
    setActiveCalibration(null);
    await AsyncStorage.removeItem(STORAGE_KEY_CALIBRATION);
  };

  const isCalibrationValid = !!(
    activeCalibration &&
    activeCalibration.isValid &&
    new Date(activeCalibration.expiresAt).getTime() > Date.now()
  );

  return (
    <CalibrationContext.Provider
      value={{
        activeCalibration,
        saveCalibration,
        isCalibrationValid,
        clearCalibration,
      }}
    >
      {children}
    </CalibrationContext.Provider>
  );
};

export const useCalibration = () => {
  const context = useContext(CalibrationContext);
  if (!context) throw new Error('useCalibration must be used within CalibrationProvider');
  return context;
};
