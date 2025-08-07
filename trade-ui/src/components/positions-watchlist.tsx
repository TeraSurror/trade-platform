'use client';

import { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { cn } from '@/lib/utils';

export function PositionsWatchlist() {
  const { watchlist, selectedSymbol, setSelectedSymbol, portfolio } = useAppStore();
  const [activeTab, setActiveTab] = useState<'positions' | 'watchlist'>('watchlist');

  return (
    <div className="bg-card rounded-lg border h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex space-x-1 bg-secondary rounded-lg p-1">
          <button
            onClick={() => setActiveTab('positions')}
            className={cn(
              'flex-1 px-3 py-2 text-sm font-medium rounded-md transition-colors',
              activeTab === 'positions'
                ? 'bg-card text-card-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            Positions
          </button>
          <button
            onClick={() => setActiveTab('watchlist')}
            className={cn(
              'flex-1 px-3 py-2 text-sm font-medium rounded-md transition-colors',
              activeTab === 'watchlist'
                ? 'bg-card text-card-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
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
  const { portfolio, selectedSymbol, setSelectedSymbol } = useAppStore();

  if (!portfolio?.holdings?.length) {
    return (
      <div className="p-4 text-center text-muted-foreground">
        <p>No positions found</p>
        <p className="text-sm mt-1">Buy stocks to see your positions here</p>
      </div>
    );
  }

  return (
    <div className="p-2">
      {portfolio.holdings.map((holding) => {
        return (
          <div
            key={holding.symbol}
            onClick={() => setSelectedSymbol(holding.symbol)}
            className={cn(
              'p-3 hover:bg-accent/50 rounded-lg cursor-pointer border-b border-border last:border-b-0',
              selectedSymbol === holding.symbol && 'bg-primary/10 border-primary/20'
            )}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
                  <span className="text-xs font-bold text-primary">
                    {holding.symbol.slice(0, 2)}
                  </span>
                </div>
                <div>
                  <div className="font-medium text-sm text-foreground">{holding.symbol}</div>
                  <div className="text-xs text-muted-foreground">{holding.name}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-medium text-sm text-foreground">${holding.current_price.toFixed(2)}</div>
                <div className={cn(
                  'text-xs',
                  holding.unrealized_gain_loss >= 0 ? 'text-success' : 'text-danger'
                )}>
                  {holding.unrealized_gain_loss >= 0 ? '+' : ''}${Math.abs(holding.unrealized_gain_loss).toFixed(2)}
                  <span className="ml-1">
                    ({holding.unrealized_gain_loss >= 0 ? '+' : ''}{holding.unrealized_gain_loss_percent.toFixed(2)}%)
                  </span>
                </div>
              </div>
            </div>
            <div className="mt-2 flex justify-between text-xs text-muted-foreground">
              <span>{holding.quantity} shares</span>
              <span>Value: ${holding.total_value.toFixed(2)}</span>
            </div>
            <div className="mt-1 text-xs text-muted-foreground">
              Avg Cost: ${holding.average_price.toFixed(2)}
            </div>
          </div>
        );
      })}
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
      <div className="p-4 text-center text-muted-foreground">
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
            'p-3 hover:bg-accent/50 rounded-lg cursor-pointer border-b border-border last:border-b-0',
            selectedSymbol === item.symbol && 'bg-primary/10 border-primary/20'
          )}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center">
                <span className="text-xs font-bold text-secondary-foreground">
                  {item.symbol.slice(0, 2)}
                </span>
              </div>
              <div>
                <div className="font-medium text-sm text-foreground">{item.symbol}</div>
                <div className="text-xs text-muted-foreground truncate max-w-[80px]">
                  {item.name}
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="font-medium text-sm text-foreground">${item.price.toFixed(2)}</div>
              <div className={cn(
                'text-xs',
                item.change >= 0 ? 'text-success' : 'text-danger'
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