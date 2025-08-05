'use client';

import { useEffect, useRef, useState } from 'react';
import { useAppStore } from '@/lib/store';
import { cn } from '@/lib/utils';

// We'll use a simple candlestick chart implementation since lightweight-charts needs client-side rendering
export function TradingChart() {
  const { selectedSymbol, historicalData, timeframe, setTimeframe } = useAppStore();
  const [chartType, setChartType] = useState<'candlestick' | 'line'>('candlestick');

  const timeframes = ['1D', '1W', '1M', '3M', '6M', '1Y'];

  return (
    <div className="bg-card rounded-lg border h-full flex flex-col">
      {/* Chart Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-foreground">{selectedSymbol}</h2>
            <p className="text-sm text-muted-foreground">Real-time customizable charts</p>
          </div>
          <div className="flex items-center space-x-2">
            {/* Chart Type Toggle */}
            <div className="flex bg-secondary rounded-lg p-1">
              <button
                onClick={() => setChartType('candlestick')}
                className={cn(
                  'px-3 py-1 text-xs font-medium rounded transition-colors',
                  chartType === 'candlestick'
                    ? 'bg-card text-card-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                Candlestick
              </button>
              <button
                onClick={() => setChartType('line')}
                className={cn(
                  'px-3 py-1 text-xs font-medium rounded transition-colors',
                  chartType === 'line'
                    ? 'bg-card text-card-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                Line
              </button>
            </div>
            
            {/* Timeframe Selector */}
            <div className="flex bg-secondary rounded-lg p-1">
              {timeframes.map((tf) => (
                <button
                  key={tf}
                  onClick={() => setTimeframe(tf)}
                  className={cn(
                    'px-3 py-1 text-xs font-medium rounded transition-colors',
                    timeframe === tf
                      ? 'bg-card text-card-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Chart Area */}
      <div className="flex-1 p-4">
        {historicalData.length > 0 ? (
          <ChartCanvas 
            data={historicalData} 
            type={chartType}
            symbol={selectedSymbol}
            timeframe={timeframe}
          />
        ) : (
          <div className="h-full flex items-center justify-center text-muted-foreground">
            <div className="text-center">
              <div className="w-16 h-16 bg-secondary rounded-lg mx-auto mb-4 flex items-center justify-center">
                <svg className="w-8 h-8 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <p>Loading chart data for {timeframe}...</p>
              <p className="text-sm mt-1">Chart for {selectedSymbol} will appear here</p>
            </div>
          </div>
        )}
      </div>

      {/* Chart Controls */}
      <div className="p-4 border-t border-border bg-secondary/50">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center space-x-4">
            <span className="text-muted-foreground">Period:</span>
            <span className="font-medium text-foreground">{timeframe}</span>
            <span className="text-muted-foreground">•</span>
            <span className="text-muted-foreground">Data Points:</span>
            <span className="font-medium text-foreground">{historicalData.length}</span>
            {historicalData.length > 0 && (
              <>
                <span className="text-muted-foreground">•</span>
                <span className="text-muted-foreground">Volume:</span>
                <span className="font-medium text-foreground">
                  {historicalData[historicalData.length - 1]?.volume 
                    ? (historicalData[historicalData.length - 1].volume / 1000000).toFixed(1) + 'M'
                    : 'N/A'
                  }
                </span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ChartCanvas({ 
  data, 
  type, 
  symbol,
  timeframe 
}: { 
  data: any[]; 
  type: 'candlestick' | 'line';
  symbol: string;
  timeframe: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current || !data.length) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * window.devicePixelRatio;
    canvas.height = rect.height * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

    // Clear canvas
    ctx.clearRect(0, 0, rect.width, rect.height);

    // Calculate price range with safety checks
    const prices = data.flatMap(d => d && typeof d.high === 'number' && typeof d.low === 'number' ? [d.high, d.low] : []);
    if (prices.length === 0) return; // No valid price data
    
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const priceRange = maxPrice - minPrice || 1; // Prevent division by zero

    // Chart dimensions
    const padding = 40;
    const chartWidth = rect.width - padding * 2;
    const chartHeight = rect.height - padding * 2;

    // Draw grid
    ctx.strokeStyle = 'hsl(217.2 32.6% 17.5%)'; // border color
    ctx.lineWidth = 1;
    
    // Horizontal grid lines
    for (let i = 0; i <= 5; i++) {
      const y = padding + (chartHeight / 5) * i;
      ctx.beginPath();
      ctx.moveTo(padding, y);
      ctx.lineTo(rect.width - padding, y);
      ctx.stroke();
    }

    // Vertical grid lines
    for (let i = 0; i <= 10; i++) {
      const x = padding + (chartWidth / 10) * i;
      ctx.beginPath();
      ctx.moveTo(x, padding);
      ctx.lineTo(x, rect.height - padding);
      ctx.stroke();
    }

    // Draw date labels
    ctx.textAlign = 'center';
    const labelCount = Math.min(5, data.length);
    if (labelCount > 0) {
      for (let i = 0; i < labelCount; i++) {
        const dataIndex = labelCount === 1 ? 0 : Math.floor((data.length - 1) * (i / (labelCount - 1)));
        const safeIndex = Math.min(dataIndex, data.length - 1);
        
        if (data[safeIndex] && data[safeIndex].timestamp) {
          const x = padding + (data.length > 1 ? (chartWidth / (data.length - 1)) * safeIndex : chartWidth / 2);
          const date = new Date(data[safeIndex].timestamp);
          
          let dateLabel = '';
          switch (timeframe) {
            case '1D':
              dateLabel = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
              break;
            case '1W':
              dateLabel = date.toLocaleDateString('en-US', { weekday: 'short' });
              break;
            case '1M':
            case '3M':
              dateLabel = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
              break;
            case '6M':
            case '1Y':
              dateLabel = date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
              break;
            default:
              dateLabel = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
          }
          
          ctx.fillText(dateLabel, x, rect.height - padding + 20);
        }
      }
    }

    // Draw price labels
    ctx.fillStyle = 'hsl(215 20.2% 65.1%)'; // muted-foreground color
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'right';
    
    for (let i = 0; i <= 5; i++) {
      const price = maxPrice - (priceRange / 5) * i;
      const y = padding + (chartHeight / 5) * i;
      ctx.fillText(price.toFixed(2), padding - 10, y + 4);
    }

    if (type === 'candlestick') {
      drawCandlesticks(ctx, data, padding, chartWidth, chartHeight, minPrice, priceRange);
    } else {
      drawLineChart(ctx, data, padding, chartWidth, chartHeight, minPrice, priceRange);
    }

  }, [data, type, timeframe]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full"
      style={{ width: '100%', height: '100%' }}
    />
  );
}

function drawCandlesticks(
  ctx: CanvasRenderingContext2D,
  data: any[],
  padding: number,
  chartWidth: number,
  chartHeight: number,
  minPrice: number,
  priceRange: number
) {
  const candleWidth = Math.max(2, chartWidth / data.length - 2);
  
  data.forEach((candle, index) => {
    // Safety check for required properties
    if (!candle || typeof candle.open !== 'number' || typeof candle.close !== 'number' || 
        typeof candle.high !== 'number' || typeof candle.low !== 'number') {
      return;
    }
    
    const x = padding + (chartWidth / data.length) * index + (chartWidth / data.length - candleWidth) / 2;
    
    const openY = padding + chartHeight - ((candle.open - minPrice) / priceRange) * chartHeight;
    const closeY = padding + chartHeight - ((candle.close - minPrice) / priceRange) * chartHeight;
    const highY = padding + chartHeight - ((candle.high - minPrice) / priceRange) * chartHeight;
    const lowY = padding + chartHeight - ((candle.low - minPrice) / priceRange) * chartHeight;
    
    const isGreen = candle.close > candle.open;
    
    // Draw wick
    ctx.strokeStyle = isGreen ? '#10b981' : '#ef4444';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + candleWidth / 2, highY);
    ctx.lineTo(x + candleWidth / 2, lowY);
    ctx.stroke();
    
    // Draw body
    ctx.fillStyle = isGreen ? '#10b981' : '#ef4444';
    const bodyHeight = Math.abs(closeY - openY);
    const bodyY = Math.min(openY, closeY);
    
    if (bodyHeight < 1) {
      // Doji - draw a line
      ctx.beginPath();
      ctx.moveTo(x, bodyY);
      ctx.lineTo(x + candleWidth, bodyY);
      ctx.stroke();
    } else {
      ctx.fillRect(x, bodyY, candleWidth, bodyHeight);
    }
  });
}

function drawLineChart(
  ctx: CanvasRenderingContext2D,
  data: any[],
  padding: number,
  chartWidth: number,
  chartHeight: number,
  minPrice: number,
  priceRange: number
) {
  ctx.strokeStyle = '#3b82f6';
  ctx.lineWidth = 2;
  ctx.beginPath();
  
  data.forEach((point, index) => {
    // Safety check for required properties
    if (!point || typeof point.close !== 'number') {
      return;
    }
    
    const x = padding + (data.length > 1 ? (chartWidth / (data.length - 1)) * index : chartWidth / 2);
    const y = padding + chartHeight - ((point.close - minPrice) / priceRange) * chartHeight;
    
    if (index === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  });
  
  ctx.stroke();
  
  // Add gradient fill
  ctx.lineTo(padding + chartWidth, padding + chartHeight);
  ctx.lineTo(padding, padding + chartHeight);
  ctx.closePath();
  
  const gradient = ctx.createLinearGradient(0, padding, 0, padding + chartHeight);
  gradient.addColorStop(0, 'rgba(59, 130, 246, 0.1)');
  gradient.addColorStop(1, 'rgba(59, 130, 246, 0)');
  ctx.fillStyle = gradient;
  ctx.fill();
}