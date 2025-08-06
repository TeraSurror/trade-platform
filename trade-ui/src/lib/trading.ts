import { AuthService } from './auth';
import { TradeRequest, TradeResponse, PortfolioHolding, Transaction, PortfolioSummary } from '@/types';

export class TradingService {
  static async buyStock(tradeRequest: TradeRequest): Promise<TradeResponse> {
    const response = await AuthService.apiRequest('/api/trade/buy', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(tradeRequest),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to buy stock');
    }

    return response.json();
  }

  static async sellStock(tradeRequest: TradeRequest): Promise<TradeResponse> {
    const response = await AuthService.apiRequest('/api/trade/sell', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(tradeRequest),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to sell stock');
    }

    return response.json();
  }

  static async getPortfolio(): Promise<{
    holdings: PortfolioHolding[];
    summary: PortfolioSummary;
  }> {
    const response = await AuthService.apiRequest('/api/portfolio');

    if (!response.ok) {
      throw new Error('Failed to fetch portfolio');
    }

    return response.json();
  }

  static async getTransactions(limit: number = 50): Promise<{
    transactions: Transaction[];
    count: number;
  }> {
    const response = await AuthService.apiRequest(`/api/transactions?limit=${limit}`);

    if (!response.ok) {
      throw new Error('Failed to fetch transactions');
    }

    return response.json();
  }
}