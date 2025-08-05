'use client';

import { ChatBot } from '@/components/chat-bot';
import { Bot, Search, TrendingUp, Globe, Zap } from 'lucide-react';

export default function AssistantPage() {
  return (
    <div className="h-screen bg-background">
      <div className="p-6 h-full">
        <div className="mb-6">
          <div className="flex items-center mb-4">
            <Bot className="w-8 h-8 text-primary mr-3" />
            <div>
              <h1 className="text-3xl font-bold text-foreground">AI Assistant</h1>
              <p className="text-muted-foreground mt-1">
                Powered by LangGraph + Google AI with real-time web search
              </p>
            </div>
          </div>
          
          {/* Feature highlights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-card border border-border rounded-lg p-4">
              <div className="flex items-center mb-2">
                <Search className="w-5 h-5 text-primary mr-2" />
                <h3 className="font-semibold text-sm">Web Search</h3>
              </div>
              <p className="text-xs text-muted-foreground">
                Real-time information from the web with AI-powered analysis
              </p>
            </div>
            
            <div className="bg-card border border-border rounded-lg p-4">
              <div className="flex items-center mb-2">
                <TrendingUp className="w-5 h-5 text-primary mr-2" />
                <h3 className="font-semibold text-sm">Market Research</h3>
              </div>
              <p className="text-xs text-muted-foreground">
                Specialized financial analysis and market insights
              </p>
            </div>
            
            <div className="bg-card border border-border rounded-lg p-4">
              <div className="flex items-center mb-2">
                <Zap className="w-5 h-5 text-primary mr-2" />
                <h3 className="font-semibold text-sm">Smart Responses</h3>
              </div>
              <p className="text-xs text-muted-foreground">
                Context-aware answers using Google's Gemini AI
              </p>
            </div>
          </div>
        </div>
        
        <div className="h-[calc(100vh-280px)]">
          <ChatBot standalone={true} />
        </div>
      </div>
    </div>
  );
}