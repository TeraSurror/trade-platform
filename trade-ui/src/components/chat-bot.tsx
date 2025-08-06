'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Search, TrendingUp, Globe, AlertCircle } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { ChatMessage } from '@/types';
import { WebSearchService } from '@/lib/web-search';
import { MarkdownMessage } from './markdown-message';

interface ChatBotProps {
  standalone?: boolean;
}

export function ChatBot({ standalone = false }: ChatBotProps) {
  const { chatMessages, addChatMessage } = useAppStore();
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [searchType, setSearchType] = useState<'general' | 'market'>('general');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages]);

  const detectSearchType = (query: string): 'general' | 'market' => {
    const marketKeywords = [
      'stock', 'market', 'trading', 'investment', 'portfolio', 'earnings', 
      'dividend', 'crypto', 'bitcoin', 'ethereum', 'nasdaq', 'dow', 'sp500',
      'bull', 'bear', 'volatility', 'price', 'ticker', 'financial', 'economy'
    ];
    
    const lowerQuery = query.toLowerCase();
    return marketKeywords.some(keyword => lowerQuery.includes(keyword)) ? 'market' : 'general';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const query = input.trim();
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: query,
      timestamp: new Date(),
    };

    addChatMessage(userMessage);
    setInput('');
    setIsLoading(true);

    try {
      // Auto-detect search type or use selected type
      const detectedType = detectSearchType(query);
      const finalSearchType = searchType === 'general' ? detectedType : searchType;
      
      let searchResult;
      if (finalSearchType === 'market') {
        searchResult = await WebSearchService.marketResearch(query);
      } else {
        searchResult = await WebSearchService.searchWeb(query);
      }

      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: searchResult.response,
        timestamp: new Date(),
        isWebSearch: true,
        searchResultsCount: searchResult.search_results_count,
        error: searchResult.error,
      };

      addChatMessage(aiMessage);
    } catch (error) {
      let errorContent = 'I apologize, but I encountered an error while searching for information.';
      
      if (error instanceof Error) {
        if (error.message.includes('401') || error.message.includes('Unauthorized')) {
          errorContent = 'Please log in to use the AI assistant features.';
        } else if (error.message.includes('GOOGLE_API_KEY')) {
          errorContent = 'The AI service is currently unavailable. Please contact support.';
        } else {
          errorContent = `Error: ${error.message}. Please try again or rephrase your question.`;
        }
      }

      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: errorContent,
        timestamp: new Date(),
        error: error instanceof Error ? error.message : 'Unknown error',
      };

      addChatMessage(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={standalone 
      ? "h-full bg-card border border-border rounded-lg flex flex-col" 
      : "fixed right-0 top-12 bottom-0 w-96 bg-card border-l border-border flex flex-col"
    }>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center">
          <Bot className="w-5 h-5 text-primary mr-2" />
          <h3 className="font-semibold text-foreground">AI Assistant</h3>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setSearchType(searchType === 'general' ? 'market' : 'general')}
            className={`px-2 py-1 text-xs rounded-md transition-colors ${
              searchType === 'market' 
                ? 'bg-primary text-primary-foreground' 
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
            title={`Switch to ${searchType === 'general' ? 'market' : 'general'} search`}
          >
            {searchType === 'market' ? <TrendingUp className="w-3 h-3" /> : <Globe className="w-3 h-3" />}
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {chatMessages.length === 0 && (
          <div className="text-center text-muted-foreground py-4">
            <Bot className="w-12 h-12 mx-auto mb-4 text-primary" />
            <p className="text-sm mb-4">
              Ask me about market trends, portfolio analysis, or trading strategies!
            </p>
            
            {/* Features Overview */}
            <div className="text-left mb-4 bg-card border border-border rounded-lg p-3">
              <div className="flex items-center mb-2">
                <Search className="w-4 h-4 text-primary mr-2" />
                <span className="text-xs font-medium">Powered by AI + Web Search</span>
              </div>
              <ul className="text-xs text-muted-foreground space-y-1">
                <li>• Real-time market information</li>
                <li>• AI-powered analysis with Google Gemini</li>
                <li>• Auto-detects financial vs general queries</li>
                <li>• Sources from multiple web results</li>
              </ul>
            </div>
            
            {/* Quick Action Buttons */}
            <div className="space-y-2">
              <p className="text-xs font-medium">Try these examples:</p>
              <div className="flex flex-wrap gap-2 justify-center">
                <button
                  onClick={() => setInput("What's the latest news about Apple stock?")}
                  className="px-3 py-1 text-xs bg-muted hover:bg-muted/80 rounded-full transition-colors"
                >
                  Apple News
                </button>
                <button
                  onClick={() => setInput("Current cryptocurrency market trends")}
                  className="px-3 py-1 text-xs bg-muted hover:bg-muted/80 rounded-full transition-colors"
                >
                  Crypto Trends
                </button>
                <button
                  onClick={() => setInput("Best performing stocks this week")}
                  className="px-3 py-1 text-xs bg-muted hover:bg-muted/80 rounded-full transition-colors"
                >
                  Top Stocks
                </button>
                <button
                  onClick={() => setInput("Market outlook for 2025")}
                  className="px-3 py-1 text-xs bg-muted hover:bg-muted/80 rounded-full transition-colors"
                >
                  2025 Outlook
                </button>
              </div>
            </div>
          </div>
        )}

        {chatMessages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-lg p-3 ${
                message.role === 'user'
                  ? 'bg-primary text-primary-foreground'
                  : message.error 
                    ? 'bg-destructive/10 border border-destructive/20 text-foreground'
                    : 'bg-muted text-foreground'
              }`}
            >
              <div className="flex items-start space-x-2">
                {message.role === 'assistant' && (
                  <div className="flex items-center">
                    {message.error ? (
                      <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-destructive" />
                    ) : message.isWebSearch ? (
                      <Search className="w-4 h-4 mt-0.5 flex-shrink-0 text-primary" />
                    ) : (
                      <Bot className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    )}
                  </div>
                )}
                {message.role === 'user' && (
                  <User className="w-4 h-4 mt-0.5 flex-shrink-0" />
                )}
                <div className="flex-1">
                  {message.role === 'assistant' ? (
                    <MarkdownMessage content={message.content} />
                  ) : (
                    <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                  )}
                  <div className="flex items-center justify-between mt-1">
                    <p className="text-xs opacity-70">
                      {message.timestamp.toLocaleTimeString()}
                    </p>
                    {message.isWebSearch && message.searchResultsCount !== undefined && (
                      <p className="text-xs opacity-70 flex items-center">
                        <Search className="w-3 h-3 mr-1" />
                        {message.searchResultsCount} sources
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-muted text-foreground rounded-lg p-3 max-w-[80%]">
              <div className="flex items-center space-x-2">
                <Bot className="w-4 h-4" />
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-current rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="p-4 border-t border-border">
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center space-x-2 text-xs text-muted-foreground">
            {searchType === 'market' ? (
              <>
                <TrendingUp className="w-3 h-3" />
                <span>Market Research Mode</span>
              </>
            ) : (
              <>
                <Globe className="w-3 h-3" />
                <span>General Search Mode</span>
              </>
            )}
          </div>
          <div className="text-xs text-muted-foreground">
            Powered by AI + Web Search
          </div>
        </div>
        <div className="flex space-x-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              searchType === 'market' 
                ? "Ask about stocks, markets, or trading..." 
                : "Ask me anything..."
            }
            className="flex-1 px-3 py-2 bg-muted border border-border rounded-lg text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="px-3 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
}