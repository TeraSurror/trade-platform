'use client';

import { useQuery } from '@tanstack/react-query';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer } from 'recharts';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { formatCurrency, formatPercent } from '@/lib/utils';
import { useAppStore } from '@/lib/store';
import { Portfolio } from '@/types';

// Mock data
const mockPortfolio: Portfolio = {
  totalValue: 125430.50,
  dayChange: 2340.25,
  dayChangePercent: 1.90,
  totalGainLoss: 15430.50,
  totalGainLossPercent: 14.02,
  holdings: [],
};

const mockChartData = [
  { date: '2025-07-01', value: 110000 },
  { date: '2025-07-08', value: 112000 },
  { date: '2025-07-15', value: 108000 },
  { date: '2025-07-22', value: 115000 },
  { date: '2025-07-29', value: 125430 },
];

export function PortfolioSummary() {
  const { portfolio } = useAppStore();
  
  // Use portfolio from store, fallback to mock data if not available
  const portfolioData = portfolio || mockPortfolio;

  const isPositive = portfolioData.dayChange >= 0;

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-foreground">Portfolio Overview</h2>
        <div className="flex items-center space-x-4">
          <div className="text-right">
            <p className="text-2xl font-bold text-foreground">
              {formatCurrency(portfolioData.totalValue)}
            </p>
            <div className={`flex items-center ${isPositive ? 'text-success' : 'text-danger'}`}>
              {isPositive ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
              <span className="text-sm font-medium">
                {formatCurrency(Math.abs(portfolioData.dayChange))} ({formatPercent(Math.abs(portfolioData.dayChangePercent))})
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="h-64 mb-4">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={mockChartData}>
            <XAxis 
              dataKey="date" 
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
            />
            <YAxis 
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
              tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
            />
            <Line 
              type="monotone" 
              dataKey="value" 
              stroke="hsl(var(--primary))" 
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
        <div>
          <p className="text-sm text-muted-foreground">Total Gain/Loss</p>
          <p className={`text-lg font-semibold ${
            portfolioData.totalGainLoss >= 0 ? 'text-success' : 'text-danger'
          }`}>
            {formatCurrency(portfolioData.totalGainLoss)} ({formatPercent(portfolioData.totalGainLossPercent)})
          </p>
        </div>
        <div>
          <p className="text-sm text-muted-foreground">Today's Change</p>
          <p className={`text-lg font-semibold ${isPositive ? 'text-success' : 'text-danger'}`}>
            {formatCurrency(Math.abs(portfolioData.dayChange))} ({formatPercent(Math.abs(portfolioData.dayChangePercent))})
          </p>
        </div>
      </div>
    </div>
  );
}