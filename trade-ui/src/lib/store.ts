import { create } from 'zustand';
import { Stock, Portfolio, NewsItem, ChatMessage, WatchlistItem, HistoricalData, Event } from '@/types';

interface AppState {
  // Market data
  stocks: Stock[];
  portfolio: Portfolio | null;
  news: NewsItem[];
  watchlist: WatchlistItem[];
  selectedSymbol: string;
  historicalData: HistoricalData[];
  events: Event[];
  
  // Chat
  chatMessages: ChatMessage[];
  isChatOpen: boolean;
  
  // UI state
  isLoading: boolean;
  isSidebarCollapsed: boolean;
  
  // Actions
  setStocks: (stocks: Stock[]) => void;
  setPortfolio: (portfolio: Portfolio) => void;
  setNews: (news: NewsItem[]) => void;
  setWatchlist: (watchlist: WatchlistItem[]) => void;
  setSelectedSymbol: (symbol: string) => void;
  setHistoricalData: (data: HistoricalData[]) => void;
  setEvents: (events: Event[]) => void;
  addChatMessage: (message: ChatMessage) => void;
  toggleChat: () => void;
  setLoading: (loading: boolean) => void;
  toggleSidebar: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  // Initial state
  stocks: [],
  portfolio: null,
  news: [],
  watchlist: [],
  selectedSymbol: 'AAPL',
  historicalData: [],
  events: [],
  chatMessages: [],
  isChatOpen: false,
  isLoading: false,
  isSidebarCollapsed: false,
  
  // Actions
  setStocks: (stocks) => set({ stocks }),
  setPortfolio: (portfolio) => set({ portfolio }),
  setNews: (news) => set({ news }),
  setWatchlist: (watchlist) => set({ watchlist }),
  setSelectedSymbol: (selectedSymbol) => set({ selectedSymbol }),
  setHistoricalData: (historicalData) => set({ historicalData }),
  setEvents: (events) => set({ events }),
  addChatMessage: (message) => 
    set((state) => ({ 
      chatMessages: [...state.chatMessages, message] 
    })),
  toggleChat: () => set((state) => ({ isChatOpen: !state.isChatOpen })),
  setLoading: (isLoading) => set({ isLoading }),
  toggleSidebar: () => set((state) => ({ isSidebarCollapsed: !state.isSidebarCollapsed })),
}));