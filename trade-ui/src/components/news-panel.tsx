'use client';

import { useAppStore } from '@/lib/store';
import { formatDistanceToNow } from 'date-fns';

export function NewsPanel() {
  const { news, selectedSymbol } = useAppStore();

  return (
    <div className="bg-white rounded-lg border h-64 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-900">News</h3>
          <div className="flex items-center space-x-2">
            <button className="text-xs text-blue-600 hover:text-blue-700">
              {selectedSymbol}
            </button>
            <span className="text-xs text-gray-400">•</span>
            <button className="text-xs text-gray-600 hover:text-gray-700">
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
          <div className="flex items-center justify-center h-full text-gray-500">
            <div className="text-center">
              <div className="w-12 h-12 bg-gray-100 rounded-lg mx-auto mb-3 flex items-center justify-center">
                <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
        return 'text-green-600 bg-green-50';
      case 'negative':
        return 'text-red-600 bg-red-50';
      default:
        return 'text-gray-600 bg-gray-50';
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
    <div className="p-3 hover:bg-gray-50 rounded-lg cursor-pointer border border-gray-100">
      <div className="flex items-start space-x-3">
        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${getSentimentColor(news.sentiment)}`}>
          {getSentimentIcon(news.sentiment)}
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-medium text-gray-900 line-clamp-2 leading-tight">
            {news.title}
          </h4>
          <p className="text-xs text-gray-600 mt-1 line-clamp-2">
            {news.summary}
          </p>
          <div className="flex items-center justify-between mt-2">
            <span className="text-xs text-gray-500">{news.source}</span>
            <span className="text-xs text-gray-400">
              {formatDistanceToNow(new Date(news.publishedAt), { addSuffix: true })}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}