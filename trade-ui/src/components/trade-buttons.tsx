"use client";

import { useState } from "react";
import { useAppStore } from "@/lib/store";
import { TradeOrder, TradeRequest } from "@/types";
import { TradingService } from "@/lib/trading";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function TradeButtons() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [tradeType, setTradeType] = useState<"buy" | "sell">("buy");
  const { selectedSymbol } = useAppStore();

  const openTradeModal = (type: "buy" | "sell") => {
    setTradeType(type);
    setIsModalOpen(true);
  };

  return (
    <>
      <div className="flex items-center space-x-2">
        <button
          onClick={() => openTradeModal("buy")}
          className="px-4 py-2 bg-success text-white rounded-lg font-medium hover:bg-success/90 transition-colors"
        >
          Buy
        </button>
        <button
          onClick={() => openTradeModal("sell")}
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
  symbol,
}: {
  isOpen: boolean;
  onClose: () => void;
  tradeType: "buy" | "sell";
  symbol: string;
}) {
  const [orderType, setOrderType] = useState<"market" | "limit">("market");
  const [quantity, setQuantity] = useState("");
  const [price, setPrice] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  const queryClient = useQueryClient();

  const tradeMutation = useMutation({
    mutationFn: async (tradeRequest: TradeRequest) => {
      if (tradeType === "buy") {
        return TradingService.buyStock(tradeRequest);
      } else {
        return TradingService.sellStock(tradeRequest);
      }
    },
    onSuccess: (data) => {
      setSuccess(data.message);
      setError(null);
      // Invalidate and refetch portfolio data
      queryClient.invalidateQueries({ queryKey: ["portfolio"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["market-overview"] });
      
      // Close modal after a short delay to show success message
      setTimeout(() => {
        onClose();
        resetForm();
      }, 2000);
    },
    onError: (error: Error) => {
      setError(error.message);
      setSuccess(null);
    },
  });

  const resetForm = () => {
    setQuantity("");
    setPrice("");
    setOrderType("market");
    setError(null);
    setSuccess(null);
    setIsSubmitting(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setIsSubmitting(true);

    const tradeRequest: TradeRequest = {
      symbol,
      quantity: parseInt(quantity),
      order_type: orderType,
      price: orderType === "limit" ? parseFloat(price) : undefined,
    };

    tradeMutation.mutate(tradeRequest);
  };

  return (
    <div className={`fixed inset-0 z-50 ${isOpen ? "block" : "hidden"}`}>
      <div className="fixed inset-0 bg-black bg-opacity-25" onClick={onClose} />
      <div className="fixed inset-0 overflow-y-auto">
        <div className="flex min-h-full items-center justify-center p-4 text-center">
          <div className="w-full max-w-md transform overflow-hidden rounded-2xl bg-card p-6 text-left align-middle shadow-xl border">
            <h3 className="text-lg font-medium leading-6 text-card-foreground mb-4">
              {tradeType === "buy" ? "Buy" : "Sell"} {symbol}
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
                    onClick={() => setOrderType("market")}
                    className={`flex-1 px-3 py-2 text-sm font-medium rounded-lg border ${
                      orderType === "market"
                        ? "bg-primary/10 border-primary/20 text-primary"
                        : "bg-card border-border text-foreground hover:bg-accent/50"
                    }`}
                  >
                    Market
                  </button>
                  <button
                    type="button"
                    onClick={() => setOrderType("limit")}
                    className={`flex-1 px-3 py-2 text-sm font-medium rounded-lg border ${
                      orderType === "limit"
                        ? "bg-primary/10 border-primary/20 text-primary"
                        : "bg-card border-border text-foreground hover:bg-accent/50"
                    }`}
                  >
                    Limit
                  </button>
                </div>
              </div>

              {/* Quantity */}
              <div>
                <label
                  htmlFor="quantity"
                  className="block text-sm font-medium text-foreground mb-2"
                >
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
              {orderType === "limit" && (
                <div>
                  <label
                    htmlFor="price"
                    className="block text-sm font-medium text-foreground mb-2"
                  >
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
                <h4 className="text-sm font-medium text-foreground mb-2">
                  Order Summary
                </h4>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Symbol:</span>
                    <span className="font-medium text-foreground">
                      {symbol}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Action:</span>
                    <span
                      className={`font-medium ${
                        tradeType === "buy" ? "text-success" : "text-danger"
                      }`}
                    >
                      {tradeType.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Quantity:</span>
                    <span className="font-medium text-foreground">
                      {quantity || "0"} shares
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Order Type:</span>
                    <span className="font-medium text-foreground capitalize">
                      {orderType}
                    </span>
                  </div>
                  {orderType === "limit" && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        Limit Price:
                      </span>
                      <span className="font-medium text-foreground">
                        ${price || "0.00"}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Error/Success Messages */}
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <p className="text-sm text-red-800">{error}</p>
                </div>
              )}
              
              {success && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                  <p className="text-sm text-green-800">{success}</p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    resetForm();
                  }}
                  disabled={tradeMutation.isPending}
                  className="flex-1 px-4 py-2 text-sm font-medium text-foreground bg-card border border-border rounded-lg hover:bg-accent/50 focus:ring-2 focus:ring-primary transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={tradeMutation.isPending || !quantity || (orderType === "limit" && !price)}
                  className={`flex-1 px-4 py-2 text-sm font-medium text-white rounded-lg focus:ring-2 focus:ring-offset-2 transition-colors disabled:opacity-50 ${
                    tradeType === "buy"
                      ? "bg-success hover:bg-success/90 focus:ring-success"
                      : "bg-danger hover:bg-danger/90 focus:ring-danger"
                  }`}
                >
                  {tradeMutation.isPending ? (
                    <span className="flex items-center justify-center">
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Processing...
                    </span>
                  ) : (
                    `Place ${tradeType === "buy" ? "Buy" : "Sell"} Order`
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
