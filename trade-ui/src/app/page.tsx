'use client';

import { useQuery } from '@tanstack/react-query';
import { PortfolioSummary } from '@/components/portfolio-summary';
import { MarketOverview } from '@/components/market-overview';
import { NewsFeed } from '@/components/news-feed';
import { ChatBot } from '@/components/chat-bot';
import { useAppStore } from '@/lib/store';

export default function Dashboard() {
  const { isChatOpen } = useAppStore();

  return (
    <div className="flex h-screen">
      <div className={cn(
        'flex-1 p-6 transition-all duration-300',
        isChatOpen ? 'mr-96' : 'mr-0'
      )}>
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
      
      {isChatOpen && <ChatBot />}
    </div>
  );
}

function cn(...classes: string[]) {
  return classes.filter(Boolean).join(' ');
}