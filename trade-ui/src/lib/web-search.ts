import { AuthService } from './auth';
import { WebSearchRequest, WebSearchResponse } from '@/types';

export class WebSearchService {
  static async searchWeb(query: string): Promise<WebSearchResponse> {
    const response = await AuthService.apiRequest('/api/web-search', {
      method: 'POST',
      body: JSON.stringify({ query }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Web search failed');
    }

    return response.json();
  }

  static async marketResearch(query: string): Promise<WebSearchResponse> {
    const response = await AuthService.apiRequest('/api/market-research', {
      method: 'POST',
      body: JSON.stringify({ query }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Market research failed');
    }

    return response.json();
  }

  static async quickSearch(query: string): Promise<WebSearchResponse> {
    const response = await AuthService.apiRequest(`/api/web-search?q=${encodeURIComponent(query)}`);

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Quick search failed');
    }

    return response.json();
  }
}