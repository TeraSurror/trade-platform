"use client";

import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAppStore } from "@/lib/store";
import { AuthService } from "@/lib/auth";
import { PositionsWatchlist } from "./positions-watchlist";
import { TradingChart } from "./trading-chart";
import { TradeButtons } from "./trade-buttons";
import { NewsPanel } from "./news-panel";
import { EventsPanel } from "./events-panel";

export function TradingDashboard() {
  const {
    selectedSymbol,
    setWatchlist,
    setHistoricalData,
    setNews,
    setEvents,
  } = useAppStore();

  // Fetch watchlist data
  const { data: marketData } = useQuery({
    queryKey: ["market-overview"],
    queryFn: async () => {
      const response = await AuthService.apiRequest('/api/market/overview');
      if (!response.ok) throw new Error('Failed to fetch market data');
      return response.json();
    },
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Fetch historical data for selected symbol
  const { data: historicalData } = useQuery({
    queryKey: ["historical-data", selectedSymbol],
    queryFn: async () => {
      const response = await AuthService.apiRequest(
        `/api/stocks/${selectedSymbol}/historical?limit=100`
      );
      if (!response.ok) throw new Error('Failed to fetch historical data');
      return response.json();
    },
    enabled: !!selectedSymbol,
  });

  // Update store when data changes
  useEffect(() => {
    if (marketData?.market_data) {
      const watchlistItems = marketData.market_data.map((item: any) => ({
        symbol: item.symbol,
        name: getCompanyName(item.symbol),
        price: item.current_price,
        change: calculateChange(item.current_price, item["30_day_avg"]),
        changePercent: calculateChangePercent(
          item.current_price,
          item["30_day_avg"]
        ),
      }));
      setWatchlist(watchlistItems);
    }
  }, [marketData, setWatchlist]);

  useEffect(() => {
    if (historicalData?.data) {
      setHistoricalData(historicalData.data);
    }
  }, [historicalData, setHistoricalData]);

  // Fetch news data
  const { data: newsData } = useQuery({
    queryKey: ["news", selectedSymbol],
    queryFn: async () => {
      const response = await AuthService.apiRequest(
        `/api/news?symbol=${selectedSymbol}`
      );
      if (!response.ok) throw new Error('Failed to fetch news data');
      return response.json();
    },
    refetchInterval: 60000, // Refresh every minute
  });

  // Fetch events data
  const { data: eventsData } = useQuery({
    queryKey: ["events", selectedSymbol],
    queryFn: async () => {
      const response = await AuthService.apiRequest(
        `/api/events?symbol=${selectedSymbol}`
      );
      if (!response.ok) throw new Error('Failed to fetch events data');
      return response.json();
    },
    refetchInterval: 300000, // Refresh every 5 minutes
  });

  // Update news and events when data changes
  useEffect(() => {
    if (newsData?.news) {
      const formattedNews = newsData.news.map((item: any) => ({
        id: item.id,
        title: item.title,
        summary: item.summary,
        url: item.url,
        publishedAt: item.published_at,
        source: item.source,
        sentiment: item.sentiment,
      }));
      setNews(formattedNews);
    }
  }, [newsData, setNews]);

  useEffect(() => {
    if (eventsData?.events) {
      const formattedEvents = eventsData.events.map((item: any) => ({
        id: item.id,
        symbol: item.symbol,
        type: item.type,
        title: item.title,
        date: item.date,
        description: item.description,
      }));
      setEvents(formattedEvents);
    }
  }, [eventsData, setEvents]);

  return (
    <div className="h-screen bg-background p-4 overflow-hidden">
      {/* Top Bar */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-4">
          <div className="px-3 py-1 bg-success/20 text-success rounded-full text-sm font-medium">
            Streaming market quotes
          </div>
          <div className="px-3 py-1 bg-primary/20 text-primary rounded-full text-sm font-medium">
            Option analysis
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <button className="px-3 py-1 bg-secondary text-secondary-foreground rounded-full text-sm font-medium hover:bg-secondary/80 transition-colors">
            Settings
          </button>
          <TradeButtons />
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-12 gap-4 h-[calc(100vh-120px)]">
        {/* Left Panel - Positions & Watchlist */}
        <div className="col-span-3">
          <PositionsWatchlist />
        </div>

        {/* Center Panel - Chart */}
        <div className="col-span-6">
          <TradingChart />
        </div>

        {/* Right Panel - News & Events */}
        <div className="col-span-3 space-y-4">
          <NewsPanel />
          <EventsPanel />
        </div>
      </div>
    </div>
  );
}

// Helper functions
function getCompanyName(symbol: string): string {
  const names: Record<string, string> = {
    AAPL: "Apple Inc.",
    MSFT: "Microsoft Corporation",
    GOOG: "Alphabet Inc.",
    TSLA: "Tesla, Inc.",
    IBM: "International Business Machines",
    WMT: "Walmart Inc.",
    UL: "Unilever PLC",
  };
  return names[symbol] || symbol;
}

function calculateChange(current: number, previous: number): number {
  return current - previous;
}

function calculateChangePercent(current: number, previous: number): number {
  return ((current - previous) / previous) * 100;
}
