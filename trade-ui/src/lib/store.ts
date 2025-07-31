import { create } from 'zustand';
import { Stock, Portfolio, NewsItem, ChatMessage } from '@/types';

interface AppState {
  // Market data
  stocks: Stock[];
  portfolio: Portfolio | null;
  news: NewsItem[];
  
  // Chat
  chatMessages: ChatMessage[];
  isChatOpen: boolean;
  
  // UI state
  isLoading: boolean;
  
  // Actions
  setStocks: (stocks: Stock[]) => void;
  setPortfolio: (portfolio: Portfolio) => void;
  setNews: (news: NewsItem[]) => void;
  addChatMessage: (message: ChatMessage) => void;
  toggleChat: () => void;
  setLoading: (loading: boolean) => void;
}

export const useAppStore = create<AppState>((set) => ({
  // Initial state
  stocks: [],
  portfolio: null,
  news: [],
  chatMessages: [],
  isChatOpen: false,
  isLoading: false,
  
  // Actions
  setStocks: (stocks) => set({ stocks }),
  setPortfolio: (portfolio) => set({ portfolio }),
  setNews: (news) => set({ news }),
  addChatMessage: (message) => 
    set((state) => ({ 
      chatMessages: [...state.chatMessages, message] 
    })),
  toggleChat: () => set((state) => ({ isChatOpen: !state.isChatOpen })),
  setLoading: (isLoading) => set({ isLoading }),
}));