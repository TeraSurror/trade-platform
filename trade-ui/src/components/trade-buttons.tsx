'use client';

import { useState } from 'react';
import { Fragment } from 'react';
import { useAppStore } from '@/lib/store';
import { TradeOrder } from '@/types';

export function TradeButtons() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [tradeType, setTradeType] = useState<'buy' | 'sell'>('buy');
  const { selectedSymbol } = useAppStore();

  const openTradeModal = (type: 'buy' | 'sell') => {
    setTradeType(type);
    setIsModalOpen(true);
  };

  return (
    <>
      <div className="flex items-center space-x-2">
        <button
          onClick={() => openTradeModal('buy')}
          className="px-4 py-2 bg-success text-white rounded-lg font-medium hover:bg-success/90 transition-colors"
        >
          Buy
        </button>
        <button
          onClick={() => openTradeModal('sell')}
          className="px-4 py-2 bg-danger text-white rounded-lg font-medium hover:bg-danger/90 transition-colors"
        >
          Sell
        </button>
      </div>

      <TradeModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        tradeType={tradeType}
        symbol={selectedSymbol}
      />
    </>
  );
}

function TradeModal({
  isOpen,
  onClose,
  tradeType,
  symbol
}: {
  isOpen: boolean;
  onClose: () => void;
  tradeType: 'buy' | 'sell';
  symbol: string;
}) {
  const [orderType, setOrderType] = useState<'market' | 'limit'>('market');
  const [quantity, setQuantity] = useState('');
  const [price, setPrice] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const order: TradeOrder = {
      symbol,
      type: tradeType,
      quantity: parseInt(quantity),
      price: orderType === 'limit' ? parseFloat(price) : undefined,
      orderType
    };

    console.log('Submitting order:', order);
    // Here you would typically send the order to your backend
    
    onClose();
    // Reset form
    setQuantity('');
    setPrice('');
    setOrderType('market');
  };

  return (
    <div className={`fixed inset-0 z-50 ${isOpen ? 'block' : 'hidden'}`}>
      <div className="fixed inset-0 bg-black bg-opacity-25" onClick={onClose} />
      <div className="fixed inset-0 overflow-y-auto">
        <div className="flex min-h-full items-center justify-center p-4 text-center">
          <div className="w-full max-w-md transform overflow-hidden rounded-2xl bg-card p-6 text-left align-middle shadow-xl border">
            <h3 className="text-lg font-medium leading-6 text-card-foreground mb-4">
              {tradeType === 'buy' ? 'Buy' : 'Sell'} {symbol}
            </h3>

                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Order Type */}
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Order Type
                    </label>
                    <div className="flex space-x-2">
                      <button
                        type="button"
                        onClick={() => setOrderType('market')}
                        className={`flex-1 px-3 py-2 text-sm font-medium rounded-lg border ${
                          orderType === 'market'
                            ? 'bg-primary/10 border-primary/20 text-primary'
                            : 'bg-card border-border text-foreground hover:bg-accent/50'
                        }`}
                      >
                        Market
                      </button>
                      <button
                        type="button"
                        onClick={() => setOrderType('limit')}
                        className={`flex-1 px-3 py-2 text-sm font-medium rounded-lg border ${
                          orderType === 'limit'
                            ? 'bg-primary/10 border-primary/20 text-primary'
                            : 'bg-card border-border text-foreground hover:bg-accent/50'
                        }`}
                      >
                        Limit
                      </button>
                    </div>
                  </div>

                  {/* Quantity */}
                  <div>
                    <label htmlFor="quantity" className="block text-sm font-medium text-foreground mb-2">
                      Quantity
                    </label>
                    <input
                      type="number"
                      id="quantity"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground focus:ring-2 focus:ring-primary focus:border-primary"
                      placeholder="Enter number of shares"
                      required
                      min="1"
                    />
                  </div>

                  {/* Price (for limit orders) */}
                  {orderType === 'limit' && (
                    <div>
                      <label htmlFor="price" className="block text-sm font-medium text-foreground mb-2">
                        Limit Price
                      </label>
                      <input
                        type="number"
                        id="price"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground focus:ring-2 focus:ring-primary focus:border-primary"
                        placeholder="Enter limit price"
                        required
                        step="0.01"
                        min="0"
                      />
                    </div>
                  )}

                  {/* Order Summary */}
                  <div className="bg-secondary/50 rounded-lg p-3">
                    <h4 className="text-sm font-medium text-foreground mb-2">Order Summary</h4>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Symbol:</span>
                        <span className="font-medium text-foreground">{symbol}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Action:</span>
                        <span className={`font-medium ${tradeType === 'buy' ? 'text-success' : 'text-danger'}`}>
                          {tradeType.toUpperCase()}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Quantity:</span>
                        <span className="font-medium text-foreground">{quantity || '0'} shares</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Order Type:</span>
                        <span className="font-medium text-foreground capitalize">{orderType}</span>
                      </div>
                      {orderType === 'limit' && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Limit Price:</span>
                          <span className="font-medium text-foreground">${price || '0.00'}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex space-x-3 pt-4">
                    <button
                      type="button"
                      onClick={onClose}
                      className="flex-1 px-4 py-2 text-sm font-medium text-foreground bg-card border border-border rounded-lg hover:bg-accent/50 focus:ring-2 focus:ring-primary transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className={`flex-1 px-4 py-2 text-sm font-medium text-white rounded-lg focus:ring-2 focus:ring-offset-2 transition-colors ${
                        tradeType === 'buy'
                          ? 'bg-success hover:bg-success/90 focus:ring-success'
                          : 'bg-danger hover:bg-danger/90 focus:ring-danger'
                      }`}
                    >
                      Place {tradeType === 'buy' ? 'Buy' : 'Sell'} Order
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
  );
}