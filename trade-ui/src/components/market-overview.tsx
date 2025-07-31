'use client';

import { useQuery } from '@tanstack/react-query';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { formatPercent } from '@/lib/utils';

const mockIndices = [
  { name: 'S&P 500', value: '4,567.89', change: 1.24, symbol: 'SPX' },
  { name: 'Dow Jones', value: '35,123.45', change: -0.67, symbol: 'DJI' },
  { name: 'NASDAQ', value: '14,234.56', change: 2.15, symbol: 'IXIC' },
  { name: 'Russell 2000', value: '2,123.45', change: 0.89, symbol: 'RUT' },
];

export function MarketOverview() {
  const { data: indices = mockIndices } = useQuery({
    queryKey: ['market-indices'],
    queryFn: async () => mockIndices,
  });

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <h2 className="text-xl font-semibold text-foreground mb-6">Market Overview</h2>
      
      <div className="space-y-4">
        {indices.map((index) => {
          const isPositive = index.change >= 0;
          return (
            <div key={index.symbol} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
              <div>
                <p className="font-medium text-foreground">{index.name}</p>
                <p className="text-sm text-muted-foreground">{index.value}</p>
              </div>
              <div className={`flex items-center ${isPositive ? 'text-success' : 'text-danger'}`}>
                {isPositive ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
                <span className="text-sm font-medium">
                  {formatPercent(Math.abs(index.change))}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}