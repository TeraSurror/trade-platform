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
          className="px-4 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors"
        >
          Buy
        </button>
        <button
          onClick={() => openTradeModal('sell')}
          className="px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors"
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
          <div className="w-full max-w-md transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl">
            <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4">
              {tradeType === 'buy' ? 'Buy' : 'Sell'} {symbol}
            </h3>

                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Order Type */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Order Type
                    </label>
                    <div className="flex space-x-2">
                      <button
                        type="button"
                        onClick={() => setOrderType('market')}
                        className={`flex-1 px-3 py-2 text-sm font-medium rounded-lg border ${
                          orderType === 'market'
                            ? 'bg-blue-50 border-blue-200 text-blue-700'
                            : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        Market
                      </button>
                      <button
                        type="button"
                        onClick={() => setOrderType('limit')}
                        className={`flex-1 px-3 py-2 text-sm font-medium rounded-lg border ${
                          orderType === 'limit'
                            ? 'bg-blue-50 border-blue-200 text-blue-700'
                            : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        Limit
                      </button>
                    </div>
                  </div>

                  {/* Quantity */}
                  <div>
                    <label htmlFor="quantity" className="block text-sm font-medium text-gray-700 mb-2">
                      Quantity
                    </label>
                    <input
                      type="number"
                      id="quantity"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter number of shares"
                      required
                      min="1"
                    />
                  </div>

                  {/* Price (for limit orders) */}
                  {orderType === 'limit' && (
                    <div>
                      <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-2">
                        Limit Price
                      </label>
                      <input
                        type="number"
                        id="price"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Enter limit price"
                        required
                        step="0.01"
                        min="0"
                      />
                    </div>
                  )}

                  {/* Order Summary */}
                  <div className="bg-gray-50 rounded-lg p-3">
                    <h4 className="text-sm font-medium text-gray-900 mb-2">Order Summary</h4>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Symbol:</span>
                        <span className="font-medium">{symbol}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Action:</span>
                        <span className={`font-medium ${tradeType === 'buy' ? 'text-green-600' : 'text-red-600'}`}>
                          {tradeType.toUpperCase()}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Quantity:</span>
                        <span className="font-medium">{quantity || '0'} shares</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Order Type:</span>
                        <span className="font-medium capitalize">{orderType}</span>
                      </div>
                      {orderType === 'limit' && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">Limit Price:</span>
                          <span className="font-medium">${price || '0.00'}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex space-x-3 pt-4">
                    <button
                      type="button"
                      onClick={onClose}
                      className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:ring-2 focus:ring-blue-500"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className={`flex-1 px-4 py-2 text-sm font-medium text-white rounded-lg focus:ring-2 focus:ring-offset-2 ${
                        tradeType === 'buy'
                          ? 'bg-green-600 hover:bg-green-700 focus:ring-green-500'
                          : 'bg-red-600 hover:bg-red-700 focus:ring-red-500'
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