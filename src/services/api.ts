import axios, { AxiosInstance } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY_BACKEND = '@milkguard_backend_url';
export const DEFAULT_BACKEND_URL = 'http://10.0.2.2:8000';

class ApiClient {
  private client: AxiosInstance;
  private currentBaseUrl: string = DEFAULT_BACKEND_URL;

  constructor() {
    this.client = axios.create({
      baseURL: this.currentBaseUrl,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    });

    this.initBaseUrl();
  }

  private async initBaseUrl() {
    try {
      const saved = await AsyncStorage.getItem(STORAGE_KEY_BACKEND);
      if (saved) {
        this.setBaseUrl(saved);
      }
    } catch (e) {
      console.warn('Could not read backend URL:', e);
    }
  }

  public setBaseUrl(newUrl: string) {
    this.currentBaseUrl = newUrl;
    this.client.defaults.baseURL = newUrl;
  }

  public getBaseUrl(): string {
    return this.currentBaseUrl;
  }

  public getInstance(): AxiosInstance {
    return this.client;
  }
}

export const apiClient = new ApiClient();
export default apiClient;
