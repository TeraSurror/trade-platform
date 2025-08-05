'use client';

import { Search, TrendingUp, Globe, Bot, Lightbulb } from 'lucide-react';

export function AIFeaturesGuide() {
  return (
    <div className="bg-card border border-border rounded-lg p-4 mb-4">
      <div className="flex items-center mb-3">
        <Lightbulb className="w-5 h-5 text-primary mr-2" />
        <h3 className="font-semibold text-sm">AI Assistant Features</h3>
      </div>
      
      <div className="space-y-3 text-xs">
        <div className="flex items-start space-x-2">
          <Search className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
          <div>
            <p className="font-medium">Real-time Web Search</p>
            <p className="text-muted-foreground">Get current information from the web with AI analysis</p>
          </div>
        </div>
        
        <div className="flex items-start space-x-2">
          <TrendingUp className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
          <div>
            <p className="font-medium">Market Research Mode</p>
            <p className="text-muted-foreground">Specialized financial analysis and trading insights</p>
          </div>
        </div>
        
        <div className="flex items-start space-x-2">
          <Globe className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
          <div>
            <p className="font-medium">General Search Mode</p>
            <p className="text-muted-foreground">Ask about any topic with intelligent responses</p>
          </div>
        </div>
        
        <div className="flex items-start space-x-2">
          <Bot className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
          <div>
            <p className="font-medium">Smart Context Detection</p>
            <p className="text-muted-foreground">Automatically switches to market mode for financial queries</p>
          </div>
        </div>
      </div>
      
      <div className="mt-3 pt-3 border-t border-border">
        <p className="text-xs text-muted-foreground">
          <strong>Tip:</strong> Click the mode toggle in the header to switch between general and market research modes.
        </p>
      </div>
    </div>
  );
}