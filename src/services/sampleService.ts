import apiClient from './api';
import {
  AnalyzeSampleRequest,
  AnalyzeSampleResponse,
  DashboardMetrics,
  AnalyticsData,
} from '@/types/api';
import { SampleAnalysisResult } from '@/types/sample';

export const sampleService = {
  async checkHealth(): Promise<{ status: string; version: string; service?: string; database?: string; ml_inference_ready?: boolean }> {
    const res = await apiClient.getInstance().get('/api/health');
    return res.data;
  },

  async analyzeSample(data: AnalyzeSampleRequest): Promise<AnalyzeSampleResponse> {
    const res = await apiClient.getInstance().post('/api/analyze', data);
    return res.data;
  },

  async analyzeImage(
    imageUri: string,
    metadata: {
      sampleId: string;
      milkType: string;
      temperature: number;
      notes?: string;
    }
  ): Promise<AnalyzeSampleResponse> {
    const formData = new FormData();
    const filename = imageUri.split('/').pop() || 'sample.jpg';
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `image/${match[1]}` : 'image/jpeg';

    formData.append('image', {
      uri: imageUri,
      name: filename,
      type,
    } as any);

    formData.append('metadata', JSON.stringify(metadata));

    const res = await apiClient.getInstance().post('/api/analyze-image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: 25000,
    });
    return res.data;
  },

  async fetchSamples(): Promise<SampleAnalysisResult[]> {
    const res = await apiClient.getInstance().get('/api/samples');
    return res.data;
  },

  async fetchSampleById(id: string): Promise<SampleAnalysisResult> {
    const res = await apiClient.getInstance().get(`/api/samples/${id}`);
    return res.data;
  },

  async deleteSample(id: string): Promise<void> {
    await apiClient.getInstance().delete(`/api/samples/${id}`);
  },

  async fetchDashboard(): Promise<DashboardMetrics> {
    const res = await apiClient.getInstance().get('/api/dashboard');
    return res.data;
  },

  async fetchAnalytics(): Promise<AnalyticsData> {
    const res = await apiClient.getInstance().get('/api/analytics');
    return res.data;
  },

  async fetchModelMetrics(): Promise<any> {
    const res = await apiClient.getInstance().get('/api/model/metrics');
    return res.data;
  },
};

export default sampleService;
