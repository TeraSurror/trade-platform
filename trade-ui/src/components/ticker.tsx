'use client';

import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { isMarketOpen } from '@/lib/market-hours';
import { formatCurrency, formatPercent } from '@/lib/utils';
import { Stock } from '@/types';

// Mock data - replace with real API
const mockStocks: Stock[] = [
  { symbol: 'AAPL', name: 'Apple Inc.', price: 175.43, change: 2.15, changePercent: 1.24 },
  { symbol: 'MSFT', name: 'Microsoft', price: 338.11, change: -1.23, changePercent: -0.36 },
  { symbol: 'GOOGL', name: 'Alphabet', price: 125.37, change: 0.87, changePercent: 0.70 },
  { symbol: 'TSLA', name: 'Tesla', price: 248.50, change: 5.20, changePercent: 2.14 },
  { symbol: 'AMZN', name: 'Amazon', price: 127.74, change: -0.45, changePercent: -0.35 },
];

export function Ticker() {
  const [marketOpen, setMarketOpen] = useState(false);

  const { data: stocks = mockStocks } = useQuery({
    queryKey: ['ticker-stocks'],
    queryFn: async () => {
      // Replace with actual API call
      return mockStocks;
    },
    enabled: marketOpen,
  });

  useEffect(() => {
    const checkMarketStatus = () => {
      setMarketOpen(isMarketOpen());
    };

    checkMarketStatus();
    const interval = setInterval(checkMarketStatus, 60000); // Check every minute

    return () => clearInterval(interval);
  }, []);

  if (!marketOpen) {
    return (
      <div className="fixed top-0 left-0 right-0 z-50 bg-muted border-b border-border">
        <div className="flex items-center justify-center h-12 text-muted-foreground">
          <span className="text-sm font-medium">Market Closed</span>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-card border-b border-border overflow-hidden">
      <div className="flex animate-scroll whitespace-nowrap h-12 items-center">
        {stocks.concat(stocks).map((stock, index) => (
          <div key={`${stock.symbol}-${index}`} className="flex items-center px-6 text-sm">
            <span className="font-semibold text-foreground mr-2">{stock.symbol}</span>
            <span className="text-foreground mr-2">{formatCurrency(stock.price)}</span>
            <span className={`flex items-center ${
              stock.change >= 0 ? 'text-success' : 'text-danger'
            }`}>
              {stock.change >= 0 ? '↗' : '↘'}
              <span className="ml-1">{formatPercent(stock.changePercent)}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}