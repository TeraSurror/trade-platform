'use client';

import { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { cn } from '@/lib/utils';

export function PositionsWatchlist() {
  const { watchlist, selectedSymbol, setSelectedSymbol, portfolio } = useAppStore();
  const [activeTab, setActiveTab] = useState<'positions' | 'watchlist'>('watchlist');

  return (
    <div className="bg-white rounded-lg border h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b">
        <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setActiveTab('positions')}
            className={cn(
              'flex-1 px-3 py-2 text-sm font-medium rounded-md transition-colors',
              activeTab === 'positions'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            )}
          >
            Positions
          </button>
          <button
            onClick={() => setActiveTab('watchlist')}
            className={cn(
              'flex-1 px-3 py-2 text-sm font-medium rounded-md transition-colors',
              activeTab === 'watchlist'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            )}
          >
            Watchlist
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'positions' ? (
          <PositionsList />
        ) : (
          <WatchlistContent 
            watchlist={watchlist} 
            selectedSymbol={selectedSymbol}
            onSelectSymbol={setSelectedSymbol}
          />
        )}
      </div>
    </div>
  );
}

function PositionsList() {
  const { portfolio } = useAppStore();

  if (!portfolio?.holdings?.length) {
    return (
      <div className="p-4 text-center text-gray-500">
        <p>No positions found</p>
        <p className="text-sm mt-1">Your portfolio positions will appear here</p>
      </div>
    );
  }

  return (
    <div className="p-2">
      {portfolio.holdings.map((holding) => (
        <div
          key={holding.id}
          className="p-3 hover:bg-gray-50 rounded-lg cursor-pointer border-b border-gray-100 last:border-b-0"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-xs font-bold text-blue-600">
                  {holding.symbol.slice(0, 2)}
                </span>
              </div>
              <div>
                <div className="font-medium text-sm">{holding.symbol}</div>
                <div className="text-xs text-gray-500">{holding.name}</div>
              </div>
            </div>
            <div className="text-right">
              <div className="font-medium text-sm">${holding.currentPrice.toFixed(2)}</div>
              <div className={cn(
                'text-xs',
                holding.dayChange >= 0 ? 'text-green-600' : 'text-red-600'
              )}>
                {holding.dayChange >= 0 ? '+' : ''}${holding.dayChange.toFixed(2)}
              </div>
            </div>
          </div>
          <div className="mt-2 text-xs text-gray-500">
            {holding.quantity} shares • ${holding.totalValue.toFixed(2)}
          </div>
        </div>
      ))}
    </div>
  );
}

function WatchlistContent({ 
  watchlist, 
  selectedSymbol, 
  onSelectSymbol 
}: {
  watchlist: any[];
  selectedSymbol: string;
  onSelectSymbol: (symbol: string) => void;
}) {
  if (!watchlist.length) {
    return (
      <div className="p-4 text-center text-gray-500">
        <p>Loading watchlist...</p>
      </div>
    );
  }

  return (
    <div className="p-2">
      {watchlist.map((item) => (
        <div
          key={item.symbol}
          onClick={() => onSelectSymbol(item.symbol)}
          className={cn(
            'p-3 hover:bg-gray-50 rounded-lg cursor-pointer border-b border-gray-100 last:border-b-0',
            selectedSymbol === item.symbol && 'bg-blue-50 border-blue-200'
          )}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                <span className="text-xs font-bold text-gray-600">
                  {item.symbol.slice(0, 2)}
                </span>
              </div>
              <div>
                <div className="font-medium text-sm">{item.symbol}</div>
                <div className="text-xs text-gray-500 truncate max-w-[120px]">
                  {item.name}
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="font-medium text-sm">${item.price.toFixed(2)}</div>
              <div className={cn(
                'text-xs',
                item.change >= 0 ? 'text-green-600' : 'text-red-600'
              )}>
                {item.change >= 0 ? '+' : ''}${item.change.toFixed(2)}
                <span className="ml-1">
                  ({item.changePercent >= 0 ? '+' : ''}{item.changePercent.toFixed(2)}%)
                </span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}