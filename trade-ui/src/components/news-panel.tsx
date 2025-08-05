'use client';

import { useAppStore } from '@/lib/store';
import { formatDistanceToNow } from 'date-fns';

export function NewsPanel() {
  const { news, selectedSymbol } = useAppStore();

  return (
    <div className="bg-card rounded-lg border h-2/4 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-foreground">News</h3>
          <div className="flex items-center space-x-2">
            <button className="text-xs text-primary hover:text-primary/80 transition-colors">
              {selectedSymbol}
            </button>
            <span className="text-xs text-muted-foreground">•</span>
            <button className="text-xs text-muted-foreground hover:text-foreground transition-colors">
              All
            </button>
          </div>
        </div>
      </div>

      {/* News List */}
      <div className="flex-1 overflow-y-auto">
        {news.length > 0 ? (
          <div className="p-2 space-y-3">
            {news.map((item) => (
              <NewsItem key={item.id} news={item} />
            ))}
          </div>
        ) : (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <div className="text-center">
              <div className="w-12 h-12 bg-secondary rounded-lg mx-auto mb-3 flex items-center justify-center">
                <svg className="w-6 h-6 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                </svg>
              </div>
              <p className="text-sm">No news available</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function NewsItem({ news }: { news: any }) {
  const getSentimentColor = (sentiment?: string) => {
    switch (sentiment) {
      case 'positive':
        return 'text-success bg-success/20';
      case 'negative':
        return 'text-danger bg-danger/20';
      default:
        return 'text-muted-foreground bg-secondary';
    }
  };

  const getSentimentIcon = (sentiment?: string) => {
    switch (sentiment) {
      case 'positive':
        return '↗';
      case 'negative':
        return '↘';
      default:
        return '→';
    }
  };

  return (
    <div className="p-3 hover:bg-accent/50 rounded-lg cursor-pointer border border-border">
      <div className="flex items-start space-x-3">
        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${getSentimentColor(news.sentiment)}`}>
          {getSentimentIcon(news.sentiment)}
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-medium text-foreground line-clamp-2 leading-tight">
            {news.title}
          </h4>
          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
            {news.summary}
          </p>
          <div className="flex items-center justify-between mt-2">
            <span className="text-xs text-muted-foreground">{news.source}</span>
            <span className="text-xs text-muted-foreground/70">
              {formatDistanceToNow(new Date(news.publishedAt), { addSuffix: true })}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}