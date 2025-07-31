'use client';

import { useEffect, useRef, useState } from 'react';
import { useAppStore } from '@/lib/store';
import { cn } from '@/lib/utils';

// We'll use a simple candlestick chart implementation since lightweight-charts needs client-side rendering
export function TradingChart() {
  const { selectedSymbol, historicalData } = useAppStore();
  const [timeframe, setTimeframe] = useState('1D');
  const [chartType, setChartType] = useState<'candlestick' | 'line'>('candlestick');

  const timeframes = ['1D', '1W', '1M', '3M', '6M', '1Y'];

  return (
    <div className="bg-white rounded-lg border h-full flex flex-col">
      {/* Chart Header */}
      <div className="p-4 border-b">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">{selectedSymbol}</h2>
            <p className="text-sm text-gray-500">Real-time customizable charts</p>
          </div>
          <div className="flex items-center space-x-2">
            {/* Chart Type Toggle */}
            <div className="flex bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setChartType('candlestick')}
                className={cn(
                  'px-3 py-1 text-xs font-medium rounded transition-colors',
                  chartType === 'candlestick'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                )}
              >
                Candlestick
              </button>
              <button
                onClick={() => setChartType('line')}
                className={cn(
                  'px-3 py-1 text-xs font-medium rounded transition-colors',
                  chartType === 'line'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                )}
              >
                Line
              </button>
            </div>
            
            {/* Timeframe Selector */}
            <div className="flex bg-gray-100 rounded-lg p-1">
              {timeframes.map((tf) => (
                <button
                  key={tf}
                  onClick={() => setTimeframe(tf)}
                  className={cn(
                    'px-3 py-1 text-xs font-medium rounded transition-colors',
                    timeframe === tf
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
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
          />
        ) : (
          <div className="h-full flex items-center justify-center text-gray-500">
            <div className="text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-lg mx-auto mb-4 flex items-center justify-center">
                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <p>Loading chart data...</p>
              <p className="text-sm mt-1">Chart for {selectedSymbol} will appear here</p>
            </div>
          </div>
        )}
      </div>

      {/* Chart Controls */}
      <div className="p-4 border-t bg-gray-50">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center space-x-4">
            <span className="text-gray-600">Volume:</span>
            <span className="font-medium">
              {historicalData.length > 0 && historicalData[historicalData.length - 1]?.volume 
                ? (historicalData[historicalData.length - 1].volume / 1000000).toFixed(1) + 'M'
                : 'N/A'
              }
            </span>
          </div>
          <div className="flex items-center space-x-4">
            <button className="text-blue-600 hover:text-blue-700">
              Indicators
            </button>
            <button className="text-blue-600 hover:text-blue-700">
              Drawing Tools
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ChartCanvas({ 
  data, 
  type, 
  symbol 
}: { 
  data: any[]; 
  type: 'candlestick' | 'line';
  symbol: string;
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

    // Calculate price range
    const prices = data.flatMap(d => [d.high, d.low]);
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const priceRange = maxPrice - minPrice;

    // Chart dimensions
    const padding = 40;
    const chartWidth = rect.width - padding * 2;
    const chartHeight = rect.height - padding * 2;

    // Draw grid
    ctx.strokeStyle = '#f0f0f0';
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

    // Draw price labels
    ctx.fillStyle = '#666';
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

  }, [data, type]);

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
    const x = padding + (chartWidth / (data.length - 1)) * index;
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