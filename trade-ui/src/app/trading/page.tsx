'use client';

import { TradingDashboard } from '@/components/trading-dashboard';

export default function TradingPage() {
  return (
    <div className="fixed inset-0 bg-background">
      <TradingDashboard />
    </div>
  );
}