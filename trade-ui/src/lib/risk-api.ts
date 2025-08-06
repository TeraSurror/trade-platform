import { AuthService } from './auth';
import { RiskMetrics, RiskBreach, RiskLimit, StressTestScenario, StressTestResult } from '@/types';

const API_BASE_URL = 'http://localhost:8000';

export class RiskApiService {
  private static async makeRequest<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.statusText}`);
    }

    return response.json();
  }

  static async getRiskMetrics(): Promise<{ metrics: RiskMetrics }> {
    return this.makeRequest('/api/risk/metrics');
  }

  static async getRiskBreaches(): Promise<{ breaches: RiskBreach[]; count: number }> {
    return this.makeRequest('/api/risk/breaches');
  }

  static async getRiskLimits(): Promise<{ limits: RiskLimit[]; count: number }> {
    return this.makeRequest('/api/risk/limits');
  }

  static async getStressTestScenarios(): Promise<{ scenarios: StressTestScenario[]; count: number }> {
    return this.makeRequest('/api/risk/stress-test/scenarios');
  }

  static async runStressTest(scenarioId: string): Promise<{ result: StressTestResult }> {
    return this.makeRequest(`/api/risk/stress-test/run/${scenarioId}`, {
      method: 'POST',
    });
  }

  static async resolveRiskBreach(breachId: string): Promise<{ success: boolean }> {
    return this.makeRequest(`/api/risk/breaches/${breachId}/resolve`, {
      method: 'POST',
    });
  }

  static async updateRiskLimit(limitId: string, newValue: number): Promise<{ success: boolean }> {
    return this.makeRequest(`/api/risk/limits/${limitId}`, {
      method: 'PUT',
      body: JSON.stringify({ limit_value: newValue }),
    });
  }
}