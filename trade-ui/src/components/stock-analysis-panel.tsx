'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAppStore } from '@/lib/store';
import { StockAnalysisService } from '@/lib/stock-analysis';
import { StockAnalysisResponse } from '@/types';
import { MarkdownMessage } from './markdown-message';
import { StockAnalysisModal } from './stock-analysis-modal';
import { formatDistanceToNow } from 'date-fns';

export function StockAnalysisPanel() {
  const { selectedSymbol } = useAppStore();
  const [isExpanded, setIsExpanded] = useState(false);
  const [showModal, setShowModal] = useState(false);

  // Fetch stock analysis
  const {
    data: analysisData,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['stock-analysis', selectedSymbol],
    queryFn: () => StockAnalysisService.analyzeStock(selectedSymbol),
    enabled: !!selectedSymbol,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
  });

  if (!selectedSymbol) {
    return (
      <div className="bg-card rounded-lg border h-96 flex flex-col">
        <div className="p-4 border-b border-border">
          <h3 className="font-semibold text-foreground">AI Stock Analysis</h3>
        </div>
        <div className="flex-1 flex items-center justify-center text-muted-foreground">
          <div className="text-center">
            <div className="w-12 h-12 bg-secondary rounded-lg mx-auto mb-3 flex items-center justify-center">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 00-2 2h2a2 2 0 002-2z" />
              </svg>
            </div>
            <p className="text-sm">Select a stock to view AI analysis</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-lg border h-96 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-foreground">AI Stock Analysis</h3>
          <div className="flex items-center space-x-2">
            <span className="text-xs text-primary font-medium">{selectedSymbol}</span>
            <button
              onClick={() => refetch()}
              disabled={isLoading}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
            >
              {isLoading ? '🔄' : '↻'}
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
              <p className="text-sm text-muted-foreground">Analyzing {selectedSymbol}...</p>
            </div>
          </div>
        ) : error ? (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <div className="text-center">
              <div className="w-12 h-12 bg-red-100 dark:bg-red-900/20 rounded-lg mx-auto mb-3 flex items-center justify-center">
                <svg className="w-6 h-6 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-sm text-red-600 dark:text-red-400">Analysis failed</p>
              <button
                onClick={() => refetch()}
                className="text-xs text-primary hover:text-primary/80 mt-1"
              >
                Try again
              </button>
            </div>
          </div>
        ) : analysisData ? (
          <AnalysisContent 
            analysis={analysisData} 
            isExpanded={isExpanded} 
            onToggleExpanded={setIsExpanded}
            onShowDetailed={() => setShowModal(true)}
          />
        ) : null}
      </div>

      {/* Detailed Analysis Modal */}
      {selectedSymbol && (
        <StockAnalysisModal
          symbol={selectedSymbol}
          isOpen={showModal}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}

function AnalysisContent({
  analysis,
  isExpanded,
  onToggleExpanded,
  onShowDetailed,
}: {
  analysis: StockAnalysisResponse;
  isExpanded: boolean;
  onToggleExpanded: (expanded: boolean) => void;
  onShowDetailed: () => void;
}) {
  return (
    <div className="p-4 space-y-4">
      {/* Recommendation Summary */}
      <div className="bg-secondary/50 rounded-lg p-3">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-2">
            <span className="text-lg">
              {StockAnalysisService.getRecommendationIcon(analysis.recommendation)}
            </span>
            <span
              className={`px-2 py-1 rounded-full text-xs font-medium ${StockAnalysisService.getRecommendationColor(
                analysis.recommendation
              )}`}
            >
              {analysis.recommendation.toUpperCase()}
            </span>
          </div>
          <div className="text-right">
            <div className={`text-sm font-medium ${StockAnalysisService.getConfidenceColor(analysis.confidence_score)}`}>
              {StockAnalysisService.formatConfidenceScore(analysis.confidence_score)}
            </div>
            <div className="text-xs text-muted-foreground">confidence</div>
          </div>
        </div>
        
        {analysis.price_target && (
          <div className="text-sm text-muted-foreground">
            Price Target: <span className="font-medium text-foreground">${analysis.price_target.toFixed(2)}</span>
          </div>
        )}
      </div>

      {/* Sentiment Indicators */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-secondary/30 rounded-lg p-2">
          <div className="flex items-center space-x-2">
            <span>{StockAnalysisService.getSentimentIcon(analysis.news_sentiment)}</span>
            <div>
              <div className="text-xs text-muted-foreground">News</div>
              <div className={`text-sm font-medium ${StockAnalysisService.getSentimentColor(analysis.news_sentiment)}`}>
                {analysis.news_sentiment}
              </div>
            </div>
          </div>
        </div>
        
        <div className="bg-secondary/30 rounded-lg p-2">
          <div className="flex items-center space-x-2">
            <span>{StockAnalysisService.getSentimentIcon(analysis.events_impact)}</span>
            <div>
              <div className="text-xs text-muted-foreground">Events</div>
              <div className={`text-sm font-medium ${StockAnalysisService.getSentimentColor(analysis.events_impact)}`}>
                {analysis.events_impact}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Key Insights */}
      <div>
        <h4 className="text-sm font-medium text-foreground mb-2">Key Insights</h4>
        <ul className="space-y-1">
          {analysis.key_insights.slice(0, isExpanded ? undefined : 3).map((insight, index) => (
            <li key={index} className="text-xs text-muted-foreground flex items-start space-x-2">
              <span className="text-primary mt-0.5">•</span>
              <span>{insight}</span>
            </li>
          ))}
        </ul>
        {analysis.key_insights.length > 3 && (
          <button
            onClick={() => onToggleExpanded(!isExpanded)}
            className="text-xs text-primary hover:text-primary/80 mt-1"
          >
            {isExpanded ? 'Show less' : `Show ${analysis.key_insights.length - 3} more`}
          </button>
        )}
      </div>

      {/* Risk Factors */}
      <div>
        <h4 className="text-sm font-medium text-foreground mb-2">Risk Factors</h4>
        <ul className="space-y-1">
          {analysis.risk_factors.slice(0, isExpanded ? undefined : 2).map((risk, index) => (
            <li key={index} className="text-xs text-muted-foreground flex items-start space-x-2">
              <span className="text-red-500 mt-0.5">⚠</span>
              <span>{risk}</span>
            </li>
          ))}
        </ul>
        {analysis.risk_factors.length > 2 && !isExpanded && (
          <button
            onClick={() => onToggleExpanded(true)}
            className="text-xs text-primary hover:text-primary/80 mt-1"
          >
            Show {analysis.risk_factors.length - 2} more risks
          </button>
        )}
      </div>

      {/* Actions */}
      <div className="border-t border-border pt-3 space-y-2">
        <div className="flex items-center justify-between">
          <button
            onClick={() => onToggleExpanded(!isExpanded)}
            className="text-xs text-primary hover:text-primary/80 flex items-center space-x-1"
          >
            <span>{isExpanded ? 'Hide' : 'Show'} summary</span>
            <svg
              className={`w-3 h-3 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          
          <button
            onClick={onShowDetailed}
            className="px-3 py-1 bg-primary text-primary-foreground rounded text-xs hover:bg-primary/90 transition-colors"
          >
            Detailed Analysis
          </button>
        </div>
        
        {isExpanded && (
          <div className="mt-3 p-3 bg-secondary/30 rounded-lg">
            <div className="text-xs text-muted-foreground mb-2">
              Generated {formatDistanceToNow(new Date(analysis.timestamp), { addSuffix: true })}
            </div>
            <div className="prose prose-sm dark:prose-invert max-w-none">
              <MarkdownMessage content={analysis.analysis} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}