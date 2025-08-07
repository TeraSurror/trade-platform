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
import { StockAnalysisPanel } from "./stock-analysis-panel";

export function TradingDashboard() {
  const {
    selectedSymbol,
    watchlist,
    setWatchlist,
    setHistoricalData,
    setNews,
    setEvents,
    setPortfolio,
    timeframe,
  } = useAppStore();

  // Fetch watchlist data
  const { data: marketData } = useQuery({
    queryKey: ["market-overview"],
    queryFn: async () => {
      const response = await AuthService.apiRequest("/api/market/overview");
      if (!response.ok) throw new Error("Failed to fetch market data");
      return response.json();
    },
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Fetch portfolio data
  const { data: portfolioData } = useQuery({
    queryKey: ["portfolio"],
    queryFn: async () => {
      const response = await AuthService.apiRequest("/api/portfolio");
      if (!response.ok) throw new Error("Failed to fetch portfolio data");
      return response.json();
    },
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Fetch historical data for selected symbol with timeframe filtering
  const { data: historicalData } = useQuery({
    queryKey: ["historical-data", selectedSymbol, timeframe],
    queryFn: async () => {
      const dateParams = getDateRangeForTimeframe(timeframe);
      const params = new URLSearchParams();

      if (dateParams.startDate) {
        params.append("start_date", dateParams.startDate);
      }
      if (dateParams.endDate) {
        params.append("end_date", dateParams.endDate);
      }
      if (dateParams.limit) {
        params.append("limit", dateParams.limit.toString());
      }

      const response = await AuthService.apiRequest(
        `/api/stocks/${selectedSymbol}/historical?${params.toString()}`
      );
      if (!response.ok) throw new Error("Failed to fetch historical data");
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
    if (portfolioData?.holdings && portfolioData?.summary) {
      const portfolio = {
        totalValue: portfolioData.summary.total_value,
        dayChange: 0, // This would need to be calculated based on previous day's value
        dayChangePercent: 0,
        totalGainLoss: portfolioData.summary.total_unrealized_gain_loss,
        totalGainLossPercent: portfolioData.summary.total_unrealized_gain_loss_percent,
        holdings: portfolioData.holdings.map((holding: any) => ({
          id: holding.symbol,
          symbol: holding.symbol,
          name: getCompanyName(holding.symbol),
          quantity: holding.quantity,
          average_price: holding.average_price,
          current_price: holding.current_price,
          total_value: holding.total_value,
          total_cost: holding.total_cost,
          unrealized_gain_loss: holding.unrealized_gain_loss,
          unrealized_gain_loss_percent: holding.unrealized_gain_loss_percent,
          last_updated: holding.last_updated,
        })),
      };
      setPortfolio(portfolio);
    }
  }, [portfolioData, setPortfolio]);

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
      if (!response.ok) throw new Error("Failed to fetch news data");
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
      if (!response.ok) throw new Error("Failed to fetch events data");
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

  // Get current stock data from watchlist
  const currentStock = watchlist.find((item) => item.symbol === selectedSymbol);
  const stockName = getCompanyName(selectedSymbol);
  const stockPrice = currentStock?.price || 0;

  return (
    <div className="h-screen bg-background p-4 overflow-hidden">
      {/* Top Bar */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <span className="text-lg font-semibold text-foreground">
              {selectedSymbol}
            </span>
            <span className="text-sm text-muted-foreground">{stockName}</span>
          </div>
          <div className="text-xl font-bold text-foreground">
            ${stockPrice.toFixed(2)}
          </div>
        </div>
        <div className="flex items-center space-x-4">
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

        {/* Right Panel - News, Events & Analysis */}
        <div className="col-span-3 space-y-4">
          <StockAnalysisPanel />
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
    ABI: "Anheuser-Busch InBev",
    AMZN: "Amazon.com Inc.",
    META: "Meta Platforms Inc.",
    NVDA: "NVIDIA Corporation",
    JPM: "JPMorgan Chase & Co.",
    V: "Visa Inc.",
    JNJ: "Johnson & Johnson",
    PG: "Procter & Gamble Co.",
  };
  return names[symbol] || symbol;
}

function calculateChange(current: number, previous: number): number {
  return current - previous;
}

function calculateChangePercent(current: number, previous: number): number {
  return ((current - previous) / previous) * 100;
}

function getDateRangeForTimeframe(timeframe: string): {
  startDate?: string;
  endDate?: string;
  limit?: number;
} {
  const now = new Date();
  const endDate = now.toISOString().split("T")[0]; // Today in YYYY-MM-DD format

  switch (timeframe) {
    case "1D":
      // For 1 day, get the last trading day data
      return { limit: 1 };

    case "1W":
      // For 1 week, get last 7 days
      const oneWeekAgo = new Date(now);
      oneWeekAgo.setDate(now.getDate() - 7);
      return {
        startDate: oneWeekAgo.toISOString().split("T")[0],
        endDate,
      };

    case "1M":
      // For 1 month, get last 30 days
      const oneMonthAgo = new Date(now);
      oneMonthAgo.setDate(now.getDate() - 30);
      return {
        startDate: oneMonthAgo.toISOString().split("T")[0],
        endDate,
      };

    case "3M":
      // For 3 months, get last 90 days
      const threeMonthsAgo = new Date(now);
      threeMonthsAgo.setDate(now.getDate() - 90);
      return {
        startDate: threeMonthsAgo.toISOString().split("T")[0],
        endDate,
      };

    case "6M":
      // For 6 months, get last 180 days
      const sixMonthsAgo = new Date(now);
      sixMonthsAgo.setDate(now.getDate() - 180);
      return {
        startDate: sixMonthsAgo.toISOString().split("T")[0],
        endDate,
      };

    case "1Y":
      // For 1 year, get last 365 days
      const oneYearAgo = new Date(now);
      oneYearAgo.setDate(now.getDate() - 365);
      return {
        startDate: oneYearAgo.toISOString().split("T")[0],
        endDate,
      };

    default:
      // Default to 1 month
      return { limit: 30 };
  }
}
