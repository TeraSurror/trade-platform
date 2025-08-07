import { create } from 'zustand';
import { Stock, Portfolio, NewsItem, ChatMessage, WatchlistItem, HistoricalData, Event, AuthUser, StockAnalysisResponse } from '@/types';

interface AppState {
  // Auth
  user: AuthUser | null;
  isAuthenticated: boolean;
  
  // Market data
  stocks: Stock[];
  portfolio: Portfolio | null;
  news: NewsItem[];
  watchlist: WatchlistItem[];
  selectedSymbol: string;
  historicalData: HistoricalData[];
  events: Event[];
  timeframe: string;
  
  // Analysis
  currentAnalysis: StockAnalysisResponse | null;
  analysisHistory: Record<string, StockAnalysisResponse>;
  
  // Chat
  chatMessages: ChatMessage[];
  
  // UI state
  isLoading: boolean;
  isSidebarCollapsed: boolean;
  
  // Actions
  setUser: (user: AuthUser | null) => void;
  setAuthenticated: (authenticated: boolean) => void;
  logout: () => void;
  setStocks: (stocks: Stock[]) => void;
  setPortfolio: (portfolio: Portfolio) => void;
  setNews: (news: NewsItem[]) => void;
  setWatchlist: (watchlist: WatchlistItem[]) => void;
  setSelectedSymbol: (symbol: string) => void;
  setHistoricalData: (data: HistoricalData[]) => void;
  setEvents: (events: Event[]) => void;
  setTimeframe: (timeframe: string) => void;
  setCurrentAnalysis: (analysis: StockAnalysisResponse | null) => void;
  addAnalysisToHistory: (symbol: string, analysis: StockAnalysisResponse) => void;
  addChatMessage: (message: ChatMessage) => void;
  setLoading: (loading: boolean) => void;
  toggleSidebar: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  // Initial state
  user: null,
  isAuthenticated: false,
  stocks: [],
  portfolio: null,
  news: [],
  watchlist: [],
  selectedSymbol: 'AAPL',
  historicalData: [],
  events: [],
  timeframe: '3M',
  currentAnalysis: null,
  analysisHistory: {},
  chatMessages: [],
  isLoading: false,
  isSidebarCollapsed: false,
  
  // Actions
  setUser: (user) => set({ user, isAuthenticated: !!user }),
  setAuthenticated: (isAuthenticated) => set({ isAuthenticated }),
  logout: () => set({ user: null, isAuthenticated: false }),
  setStocks: (stocks) => set({ stocks }),
  setPortfolio: (portfolio) => set({ portfolio }),
  setNews: (news) => set({ news }),
  setWatchlist: (watchlist) => set({ watchlist }),
  setSelectedSymbol: (selectedSymbol) => set({ selectedSymbol }),
  setHistoricalData: (historicalData) => set({ historicalData }),
  setEvents: (events) => set({ events }),
  setTimeframe: (timeframe) => set({ timeframe }),
  setCurrentAnalysis: (currentAnalysis) => set({ currentAnalysis }),
  addAnalysisToHistory: (symbol, analysis) => 
    set((state) => ({
      analysisHistory: { ...state.analysisHistory, [symbol]: analysis }
    })),
  addChatMessage: (message) => 
    set((state) => ({ 
      chatMessages: [...state.chatMessages, message] 
    })),
  setLoading: (isLoading) => set({ isLoading }),
  toggleSidebar: () => set((state) => ({ isSidebarCollapsed: !state.isSidebarCollapsed })),
}));