export interface Stock {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  volume?: number;
  marketCap?: number;
}

export interface PortfolioHolding {
  id: string;
  symbol: string;
  name: string;
  quantity: number;
  averagePrice: number;
  currentPrice: number;
  totalValue: number;
  dayChange: number;
  dayChangePercent: number;
  totalGainLoss: number;
  totalGainLossPercent: number;
  sector?: string;
}

export interface Portfolio {
  totalValue: number;
  dayChange: number;
  dayChangePercent: number;
  totalGainLoss: number;
  totalGainLossPercent: number;
  holdings: PortfolioHolding[];
}

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  url: string;
  publishedAt: string;
  source: string;
  sentiment?: "positive" | "negative" | "neutral";
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  isWebSearch?: boolean;
  searchResultsCount?: number;
  error?: string;
}

export interface WebSearchRequest {
  query: string;
}

export interface WebSearchResponse {
  query: string;
  response: string;
  search_results_count: number;
  timestamp: string;
  error?: string;
}

export interface MarketStatus {
  isOpen: boolean;
  nextOpen?: Date;
  nextClose?: Date;
  timezone: string;
}

export interface HistoricalData {
  timestamp: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface WatchlistItem {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
}

export interface TradeOrder {
  symbol: string;
  type: "buy" | "sell";
  quantity: number;
  price?: number;
  orderType: "market" | "limit";
}

export interface Event {
  id: string;
  symbol: string;
  type: "earnings" | "dividend" | "split" | "other";
  title: string;
  date: string;
  description?: string;
}

export interface AuthUser {
  id: number;
  email: string;
  full_name: string;
  is_active: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupCredentials {
  email: string;
  password: string;
  full_name: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
}
