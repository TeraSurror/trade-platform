'use client';

import { PortfolioSummary } from '@/components/portfolio-summary';
import { MarketOverview } from '@/components/market-overview';
import { NewsFeed } from '@/components/news-feed';

export default function Dashboard() {
  return (
    <div className="p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-2">
            Welcome back! Here's your trading overview.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2">
            <PortfolioSummary />
          </div>
          <div>
            <MarketOverview />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <NewsFeed />
        </div>
      </div>
    </div>
  );
}

