'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { StockAnalysisService } from '@/lib/stock-analysis';
import { StockAnalysisResponse } from '@/types';
import { MarkdownMessage } from './markdown-message';
import { formatDistanceToNow } from 'date-fns';

interface StockAnalysisModalProps {
  symbol: string;
  isOpen: boolean;
  onClose: () => void;
}

export function StockAnalysisModal({ symbol, isOpen, onClose }: StockAnalysisModalProps) {
  const [analysisType, setAnalysisType] = useState<'comprehensive' | 'technical' | 'fundamental'>('comprehensive');

  // Fetch detailed stock analysis
  const {
    data: analysisData,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['detailed-stock-analysis', symbol, analysisType],
    queryFn: () => StockAnalysisService.analyzeStock(symbol, { analysis_type: analysisType }),
    enabled: isOpen && !!symbol,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-card rounded-lg border max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-border">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-foreground">AI Stock Analysis</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Comprehensive analysis for {symbol}
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Analysis Type Selector */}
          {/* <div className="flex items-center space-x-2 mt-4">
            <span className="text-sm text-muted-foreground">Analysis Type:</span>
            {(['comprehensive', 'technical', 'fundamental'] as const).map((type) => (
              <button
                key={type}
                onClick={() => setAnalysisType(type)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                  analysisType === type
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                }`}
              >
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </button>
            ))}
            <button
              onClick={() => refetch()}
              disabled={isLoading}
              className="ml-2 text-xs text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
            >
              {isLoading ? '🔄' : '↻ Refresh'}
            </button>
          </div> */}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-muted-foreground">Generating {analysisType} analysis for {symbol}...</p>
                <p className="text-xs text-muted-foreground mt-2">This may take a few moments</p>
              </div>
            </div>
          ) : error ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-lg mx-auto mb-4 flex items-center justify-center">
                  <svg className="w-8 h-8 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <p className="text-red-600 dark:text-red-400 font-medium">Analysis Failed</p>
                <p className="text-sm text-muted-foreground mt-1">
                  {error instanceof Error ? error.message : 'Unable to generate analysis'}
                </p>
                <button
                  onClick={() => refetch()}
                  className="mt-3 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm hover:bg-primary/90 transition-colors"
                >
                  Try Again
                </button>
              </div>
            </div>
          ) : analysisData ? (
            <DetailedAnalysisContent analysis={analysisData} />
          ) : null}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-border bg-secondary/20">
          <div className="flex items-center justify-between">
            <div className="text-xs text-muted-foreground">
              {analysisData && (
                <>
                  Generated {formatDistanceToNow(new Date(analysisData.timestamp), { addSuffix: true })}
                  {analysisData.error && (
                    <span className="text-red-500 ml-2">• {analysisData.error}</span>
                  )}
                </>
              )}
            </div>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm hover:bg-primary/90 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function DetailedAnalysisContent({ analysis }: { analysis: StockAnalysisResponse }) {
  return (
    <div className="p-6 space-y-6">
      {/* Executive Summary */}
      {/* <div className="bg-gradient-to-r from-primary/10 to-secondary/10 rounded-lg p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-foreground">Executive Summary</h3>
          <div className="flex items-center space-x-4">
            <div className="text-center">
              <div className={`text-2xl font-bold ${StockAnalysisService.getConfidenceColor(analysis.confidence_score)}`}>
                {StockAnalysisService.formatConfidenceScore(analysis.confidence_score)}
              </div>
              <div className="text-xs text-muted-foreground">Confidence</div>
            </div>
            <div className="text-center">
              <div
                className={`px-4 py-2 rounded-full font-bold text-lg ${StockAnalysisService.getRecommendationColor(
                  analysis.recommendation
                )}`}
              >
                {StockAnalysisService.getRecommendationIcon(analysis.recommendation)} {analysis.recommendation.toUpperCase()}
              </div>
            </div>
          </div>
        </div>

        {analysis.price_target && (
          <div className="bg-card/50 rounded-lg p-3">
            <div className="text-sm text-muted-foreground">Price Target</div>
            <div className="text-xl font-bold text-foreground">${analysis.price_target.toFixed(2)}</div>
          </div>
        )}
      </div> */}

      {/* Sentiment Analysis */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-card/50 rounded-lg p-4">
          <h4 className="font-medium text-foreground mb-3 flex items-center">
            <span className="mr-2">📰</span>
            News Sentiment
          </h4>
          <div className="flex items-center space-x-3">
            <span className="text-2xl">{StockAnalysisService.getSentimentIcon(analysis.news_sentiment)}</span>
            <div>
              <div className={`font-medium ${StockAnalysisService.getSentimentColor(analysis.news_sentiment)}`}>
                {analysis.news_sentiment.toUpperCase()}
              </div>
              <div className="text-xs text-muted-foreground">Based on recent news</div>
            </div>
          </div>
        </div>

        <div className="bg-card/50 rounded-lg p-4">
          <h4 className="font-medium text-foreground mb-3 flex items-center">
            <span className="mr-2">📅</span>
            Events Impact
          </h4>
          <div className="flex items-center space-x-3">
            <span className="text-2xl">{StockAnalysisService.getSentimentIcon(analysis.events_impact)}</span>
            <div>
              <div className={`font-medium ${StockAnalysisService.getSentimentColor(analysis.events_impact)}`}>
                {analysis.events_impact.toUpperCase()}
              </div>
              <div className="text-xs text-muted-foreground">Upcoming events</div>
            </div>
          </div>
        </div>
      </div>

      {/* Key Insights */}
      <div className="bg-card/50 rounded-lg p-4">
        <h4 className="font-medium text-foreground mb-3 flex items-center">
          <span className="mr-2">💡</span>
          Key Insights
        </h4>
        <ul className="space-y-2">
          {analysis.key_insights.map((insight, index) => (
            <li key={index} className="flex items-start space-x-3">
              <span className="text-primary mt-1 text-sm">•</span>
              <span className="text-sm text-muted-foreground">{insight}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Risk Factors */}
      <div className="bg-card/50 rounded-lg p-4">
        <h4 className="font-medium text-foreground mb-3 flex items-center">
          <span className="mr-2">⚠️</span>
          Risk Factors
        </h4>
        <ul className="space-y-2">
          {analysis.risk_factors.map((risk, index) => (
            <li key={index} className="flex items-start space-x-3">
              <span className="text-red-500 mt-1 text-sm">⚠</span>
              <span className="text-sm text-muted-foreground">{risk}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Detailed Analysis */}
      <div className="bg-card/50 rounded-lg p-4">
        <h4 className="font-medium text-foreground mb-3 flex items-center">
          <span className="mr-2">📊</span>
          Detailed Analysis
        </h4>
        <div className="prose prose-sm dark:prose-invert max-w-none">
          <MarkdownMessage content={analysis.analysis} />
        </div>
      </div>
    </div>
  );
}