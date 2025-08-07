import { AuthService } from './auth';
import { StockAnalysisRequest, StockAnalysisResponse } from '@/types';

export class StockAnalysisService {
  static async analyzeStock(
    symbol: string,
    options: Partial<StockAnalysisRequest> = {}
  ): Promise<StockAnalysisResponse> {
    const request: StockAnalysisRequest = {
      symbol: symbol.toUpperCase(),
      include_news: true,
      include_events: true,
      analysis_type: 'comprehensive',
      ...options,
    };

    const response = await AuthService.apiRequest(`/api/stocks/${symbol}/analyze`, {
      method: 'POST',
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Stock analysis failed');
    }

    return response.json();
  }

  static getRecommendationColor(recommendation: string): string {
    switch (recommendation.toLowerCase()) {
      case 'buy':
        return 'text-green-600 bg-green-100 dark:text-green-400 dark:bg-green-900/20';
      case 'sell':
        return 'text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-900/20';
      case 'hold':
      default:
        return 'text-yellow-600 bg-yellow-100 dark:text-yellow-400 dark:bg-yellow-900/20';
    }
  }

  static getRecommendationIcon(recommendation: string): string {
    switch (recommendation.toLowerCase()) {
      case 'buy':
        return '📈';
      case 'sell':
        return '📉';
      case 'hold':
      default:
        return '➡️';
    }
  }

  static getSentimentColor(sentiment: string): string {
    switch (sentiment.toLowerCase()) {
      case 'positive':
        return 'text-green-600 dark:text-green-400';
      case 'negative':
        return 'text-red-600 dark:text-red-400';
      case 'neutral':
      default:
        return 'text-gray-600 dark:text-gray-400';
    }
  }

  static getSentimentIcon(sentiment: string): string {
    switch (sentiment.toLowerCase()) {
      case 'positive':
        return '😊';
      case 'negative':
        return '😟';
      case 'neutral':
      default:
        return '😐';
    }
  }

  static formatConfidenceScore(score: number): string {
    return `${Math.round(score * 100)}%`;
  }

  static getConfidenceColor(score: number): string {
    if (score >= 0.8) {
      return 'text-green-600 dark:text-green-400';
    } else if (score >= 0.6) {
      return 'text-yellow-600 dark:text-yellow-400';
    } else {
      return 'text-red-600 dark:text-red-400';
    }
  }
}