import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SampleAnalysisResult } from '@/types/sample';

interface AppContextType {
  backendUrl: string;
  setBackendUrl: (url: string) => Promise<void>;
  samples: SampleAnalysisResult[];
  addSample: (sample: SampleAnalysisResult) => Promise<void>;
  deleteSample: (id: string) => Promise<void>;
  getSampleById: (id: string) => SampleAnalysisResult | undefined;
  isLoadingSamples: boolean;
  isOnboarded: boolean;
  completeOnboarding: () => Promise<void>;
  resetOnboarding: () => Promise<void>;
}

const STORAGE_KEY_BACKEND = '@milkguard_backend_url';
const STORAGE_KEY_SAMPLES = '@milkguard_samples';
const STORAGE_KEY_ONBOARDING = '@milkguard_onboarding_completed';

const DEFAULT_BACKEND_URL = 'http://10.0.2.2:8000'; // Default Android emulator host loopback

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [backendUrl, setBackendUrlState] = useState<string>(DEFAULT_BACKEND_URL);
  const [samples, setSamples] = useState<SampleAnalysisResult[]>([]);
  const [isLoadingSamples, setIsLoadingSamples] = useState<boolean>(true);
  const [isOnboarded, setIsOnboarded] = useState<boolean>(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const storedUrl = await AsyncStorage.getItem(STORAGE_KEY_BACKEND);
      if (storedUrl) setBackendUrlState(storedUrl);

      const storedOnboarding = await AsyncStorage.getItem(STORAGE_KEY_ONBOARDING);
      if (storedOnboarding === 'true') setIsOnboarded(true);

      const storedSamples = await AsyncStorage.getItem(STORAGE_KEY_SAMPLES);
      if (storedSamples) {
        setSamples(JSON.parse(storedSamples));
      }
    } catch (e) {
      console.warn('Error loading persisted storage:', e);
    } finally {
      setIsLoadingSamples(false);
    }
  };

  const setBackendUrl = async (url: string) => {
    setBackendUrlState(url);
    await AsyncStorage.setItem(STORAGE_KEY_BACKEND, url);
  };

  const completeOnboarding = async () => {
    setIsOnboarded(true);
    await AsyncStorage.setItem(STORAGE_KEY_ONBOARDING, 'true');
  };

  const resetOnboarding = async () => {
    setIsOnboarded(false);
    await AsyncStorage.removeItem(STORAGE_KEY_ONBOARDING);
  };

  const addSample = async (sample: SampleAnalysisResult) => {
    setSamples((prev) => {
      const updated = [sample, ...prev.filter(s => s.sampleId !== sample.sampleId)];
      AsyncStorage.setItem(STORAGE_KEY_SAMPLES, JSON.stringify(updated)).catch(console.error);
      return updated;
    });
  };

  const deleteSample = async (id: string) => {
    setSamples((prev) => {
      const updated = prev.filter((s) => s.sampleId !== id);
      AsyncStorage.setItem(STORAGE_KEY_SAMPLES, JSON.stringify(updated)).catch(console.error);
      return updated;
    });
  };

  const getSampleById = (id: string) => {
    return samples.find((s) => s.sampleId === id);
  };

  return (
    <AppContext.Provider
      value={{
        backendUrl,
        setBackendUrl,
        samples,
        addSample,
        deleteSample,
        getSampleById,
        isLoadingSamples,
        isOnboarded,
        completeOnboarding,
        resetOnboarding,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
