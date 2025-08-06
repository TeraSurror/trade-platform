"use client";

import { useQuery } from "@tanstack/react-query";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { TrendingUp, TrendingDown, RefreshCw } from "lucide-react";
import { formatCurrency, formatPercent } from "@/lib/utils";
import { TradingService } from "@/lib/trading";
import { useAppStore } from "@/lib/store";
import { TradeButtons } from "@/components/trade-buttons";

export default function Portfolio() {
  const { setSelectedSymbol } = useAppStore();

  const {
    data: portfolioData,
    isLoading: portfolioLoading,
    error: portfolioError,
    refetch: refetchPortfolio,
  } = useQuery({
    queryKey: ["portfolio"],
    queryFn: TradingService.getPortfolio,
    refetchInterval: 30000, // Refresh every 30 seconds
    retry: 3,
  });

  const {
    data: transactionsData,
    isLoading: transactionsLoading,
    error: transactionsError,
  } = useQuery({
    queryKey: ["transactions"],
    queryFn: () => TradingService.getTransactions(10), // Get last 10 transactions
    refetchInterval: 60000, // Refresh every minute
    retry: 3,
  });

  const holdings = portfolioData?.holdings || [];
  const summary = portfolioData?.summary || {
    total_value: 0,
    total_cost: 0,
    total_unrealized_gain_loss: 0,
    total_unrealized_gain_loss_percent: 0,
    holdings_count: 0,
  };

  // Calculate allocation by holdings
  const allocationData =
    holdings.length > 0
      ? holdings
          .map((holding, index) => {
            const colors = [
              "#10b981",
              "#3b82f6",
              "#f59e0b",
              "#ef4444",
              "#8b5cf6",
              "#06b6d4",
            ];
            const percentage =
              summary.total_value > 0
                ? (holding.total_value / summary.total_value) * 100
                : 0;
            return {
              name: holding.symbol,
              value: percentage,
              color: colors[index % colors.length],
              amount: holding.total_value,
            };
          })
          .filter((item) => item.value > 0)
      : [];

  // Transform holdings data for chart
  const chartData = holdings.map((holding) => ({
    symbol: holding.symbol,
    unrealized_gain_loss_percent: holding.unrealized_gain_loss_percent,
  }));

  // Show error state if portfolio fails to load
  if (portfolioError) {
    return (
      <div className="p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-card rounded-lg border border-border p-8 text-center">
            <div className="text-danger mb-4">
              <svg
                className="w-12 h-12 mx-auto"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 18.5c-.77.833.192 2.5 1.732 2.5z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              Failed to Load Portfolio
            </h3>
            <p className="text-muted-foreground mb-4">
              {portfolioError instanceof Error
                ? portfolioError.message
                : "An error occurred while loading your portfolio"}
            </p>
            <button
              onClick={() => refetchPortfolio()}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Portfolio</h1>
            <div className="flex items-center space-x-4 mt-2">
              <p className="text-muted-foreground">
                Track your investments and performance
              </p>
              {!portfolioLoading && (
                <p className="text-xs text-muted-foreground">
                  Last updated: {new Date().toLocaleTimeString()}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => {
                if (holdings.length === 0) return;

                const csvContent = [
                  [
                    "Symbol",
                    "Quantity",
                    "Avg Price",
                    "Current Price",
                    "Total Value",
                    "Gain/Loss",
                    "Gain/Loss %",
                  ].join(","),
                  ...holdings.map((h) =>
                    [
                      h.symbol,
                      h.quantity,
                      h.average_price.toFixed(2),
                      h.current_price.toFixed(2),
                      h.total_value.toFixed(2),
                      h.unrealized_gain_loss.toFixed(2),
                      h.unrealized_gain_loss_percent.toFixed(2),
                    ].join(",")
                  ),
                ].join("\n");

                const blob = new Blob([csvContent], { type: "text/csv" });
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `portfolio-${
                  new Date().toISOString().split("T")[0]
                }.csv`;
                a.click();
                window.URL.revokeObjectURL(url);
              }}
              disabled={holdings.length === 0}
              className="px-4 py-2 text-sm border border-border rounded-lg hover:bg-muted/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Export CSV
            </button>
            <button
              onClick={() => refetchPortfolio()}
              disabled={portfolioLoading}
              className="flex items-center space-x-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              <RefreshCw
                className={`w-4 h-4 ${portfolioLoading ? "animate-spin" : ""}`}
              />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Portfolio Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-card rounded-lg border border-border p-6">
            <h3 className="text-sm font-medium text-muted-foreground mb-2">
              Total Value
            </h3>
            {portfolioLoading ? (
              <div className="animate-pulse">
                <div className="h-8 bg-muted rounded w-24"></div>
              </div>
            ) : (
              <p className="text-2xl font-bold text-foreground">
                {formatCurrency(summary.total_value)}
              </p>
            )}
          </div>
          <div className="bg-card rounded-lg border border-border p-6">
            <h3 className="text-sm font-medium text-muted-foreground mb-2">
              Total Cost
            </h3>
            {portfolioLoading ? (
              <div className="animate-pulse">
                <div className="h-8 bg-muted rounded w-24"></div>
              </div>
            ) : (
              <p className="text-2xl font-bold text-foreground">
                {formatCurrency(summary.total_cost)}
              </p>
            )}
          </div>
          <div className="bg-card rounded-lg border border-border p-6">
            <h3 className="text-sm font-medium text-muted-foreground mb-2">
              Unrealized Gain/Loss
            </h3>
            {portfolioLoading ? (
              <div className="animate-pulse">
                <div className="h-8 bg-muted rounded w-24 mb-1"></div>
                <div className="h-4 bg-muted rounded w-16"></div>
              </div>
            ) : (
              <>
                <p
                  className={`text-2xl font-bold ${
                    summary.total_unrealized_gain_loss >= 0
                      ? "text-success"
                      : "text-danger"
                  }`}
                >
                  {formatCurrency(summary.total_unrealized_gain_loss)}
                </p>
                <p
                  className={`text-sm ${
                    summary.total_unrealized_gain_loss >= 0
                      ? "text-success"
                      : "text-danger"
                  }`}
                >
                  {formatPercent(summary.total_unrealized_gain_loss_percent)}
                </p>
              </>
            )}
          </div>
          <div className="bg-card rounded-lg border border-border p-6">
            <h3 className="text-sm font-medium text-muted-foreground mb-2">
              Holdings
            </h3>
            {portfolioLoading ? (
              <div className="animate-pulse">
                <div className="h-8 bg-muted rounded w-12"></div>
              </div>
            ) : (
              <p className="text-2xl font-bold text-foreground">
                {summary.holdings_count}
              </p>
            )}
          </div>
        </div>

        {(holdings.length > 0 || portfolioLoading) && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* Sector Allocation */}
            <div className="bg-card rounded-lg border border-border p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">
                Portfolio Allocation
              </h3>
              {portfolioLoading ? (
                <div className="flex items-center justify-center h-48">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : allocationData.length > 0 ? (
                <>
                  <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={allocationData}
                          cx="50%"
                          cy="50%"
                          innerRadius={40}
                          outerRadius={80}
                          dataKey="value"
                        >
                          {allocationData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(value: any, name: any, props: any) => [
                            `${Number(value || 0).toFixed(1)}%`,
                            `${formatCurrency(props?.payload?.amount || 0)}`,
                          ]}
                          labelStyle={{ color: "hsl(var(--foreground))" }}
                          contentStyle={{
                            backgroundColor: "hsl(var(--card))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: "8px",
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-2 mt-4">
                    {allocationData.map((allocation) => (
                      <div
                        key={allocation.name}
                        className="flex items-center justify-between"
                      >
                        <div className="flex items-center">
                          <div
                            className="w-3 h-3 rounded-full mr-2"
                            style={{ backgroundColor: allocation.color }}
                          />
                          <span className="text-sm text-foreground">
                            {allocation.name}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-sm text-muted-foreground">
                            {allocation.value.toFixed(1)}%
                          </span>
                          <p className="text-xs text-muted-foreground">
                            {formatCurrency(allocation.amount)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="flex items-center justify-center h-48 text-muted-foreground">
                  No holdings to display
                </div>
              )}
            </div>

            {/* Performance Chart */}
            <div className="lg:col-span-2 bg-card rounded-lg border border-border p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">
                Holdings Performance
              </h3>
              {portfolioLoading ? (
                <div className="flex items-center justify-center h-48">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : holdings.length > 0 ? (
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <XAxis
                        dataKey="symbol"
                        axisLine={false}
                        tickLine={false}
                        tick={{
                          fill: "hsl(var(--muted-foreground))",
                          fontSize: 12,
                        }}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{
                          fill: "hsl(var(--muted-foreground))",
                          fontSize: 12,
                        }}
                        tickFormatter={(value) => `${value.toFixed(1)}%`}
                      />
                      <Tooltip
                        formatter={(value: any) => [
                          `${Number(value).toFixed(2)}%`,
                          "Gain/Loss",
                        ]}
                        labelStyle={{ color: "hsl(var(--foreground))" }}
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px",
                        }}
                      />
                      <Bar
                        dataKey="unrealized_gain_loss_percent"
                        fill="hsl(var(--primary))"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="flex items-center justify-center h-48 text-muted-foreground">
                  No holdings to display
                </div>
              )}
            </div>
          </div>
        )}

        {/* Portfolio Insights */}
        {holdings.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-card rounded-lg border border-border p-6">
              <h4 className="text-sm font-medium text-muted-foreground mb-2">
                Best Performer
              </h4>
              {holdings.length > 0 ? (
                (() => {
                  const bestPerformer = holdings.reduce((best, current) =>
                    current.unrealized_gain_loss_percent >
                    best.unrealized_gain_loss_percent
                      ? current
                      : best
                  );
                  return (
                    <div>
                      <p className="text-lg font-semibold text-foreground">
                        {bestPerformer.symbol}
                      </p>
                      <p
                        className={`text-sm ${
                          bestPerformer.unrealized_gain_loss_percent >= 0
                            ? "text-success"
                            : "text-danger"
                        }`}
                      >
                        {bestPerformer.unrealized_gain_loss_percent >= 0
                          ? "+"
                          : ""}
                        {formatPercent(
                          bestPerformer.unrealized_gain_loss_percent
                        )}
                      </p>
                    </div>
                  );
                })()
              ) : (
                <div>
                  <p className="text-lg font-semibold text-foreground">-</p>
                  <p className="text-sm text-muted-foreground">No data</p>
                </div>
              )}
            </div>

            <div className="bg-card rounded-lg border border-border p-6">
              <h4 className="text-sm font-medium text-muted-foreground mb-2">
                Largest Position
              </h4>
              {holdings.length > 0 ? (
                (() => {
                  const largestPosition = holdings.reduce((largest, current) =>
                    current.total_value > largest.total_value
                      ? current
                      : largest
                  );
                  return (
                    <div>
                      <p className="text-lg font-semibold text-foreground">
                        {largestPosition.symbol}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {formatCurrency(largestPosition.total_value)}
                      </p>
                    </div>
                  );
                })()
              ) : (
                <div>
                  <p className="text-lg font-semibold text-foreground">-</p>
                  <p className="text-sm text-muted-foreground">No data</p>
                </div>
              )}
            </div>

            <div className="bg-card rounded-lg border border-border p-6">
              <h4 className="text-sm font-medium text-muted-foreground mb-2">
                Avg. Return
              </h4>
              {holdings.length > 0 ? (
                (() => {
                  const avgReturn =
                    holdings.reduce(
                      (sum, holding) =>
                        sum + holding.unrealized_gain_loss_percent,
                      0
                    ) / holdings.length;
                  return (
                    <div>
                      <p
                        className={`text-lg font-semibold ${
                          avgReturn >= 0 ? "text-success" : "text-danger"
                        }`}
                      >
                        {formatPercent(avgReturn)}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Across {holdings.length} positions
                      </p>
                    </div>
                  );
                })()
              ) : (
                <div>
                  <p className="text-lg font-semibold text-foreground">-</p>
                  <p className="text-sm text-muted-foreground">No data</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Recent Transactions */}
        <div className="bg-card rounded-lg border border-border overflow-hidden mb-8">
          <div className="p-6 border-b border-border flex items-center justify-between">
            <h3 className="text-lg font-semibold text-foreground">
              Recent Transactions
            </h3>
            {transactionsData &&
              transactionsData.transactions &&
              transactionsData.transactions.length > 5 && (
                <button className="text-sm text-primary hover:text-primary/80 transition-colors">
                  View All ({transactionsData.count})
                </button>
              )}
          </div>
          {transactionsLoading ? (
            <div className="flex items-center justify-center h-32">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : transactionsError ? (
            <div className="flex flex-col items-center justify-center h-32 text-muted-foreground">
              <p className="text-sm text-danger mb-2">
                Failed to load transactions
              </p>
              <p className="text-xs">Please try refreshing the page</p>
            </div>
          ) : transactionsData &&
            transactionsData.transactions &&
            transactionsData.transactions.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">
                      Date
                    </th>
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">
                      Type
                    </th>
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">
                      Symbol
                    </th>
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">
                      Quantity
                    </th>
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">
                      Price
                    </th>
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">
                      Total
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {transactionsData.transactions
                    .slice(0, 5)
                    .map(
                      (transaction: {
                        id: number;
                        symbol: string;
                        transaction_type: string;
                        quantity: number;
                        price: number;
                        total_amount: number;
                        created_at: string;
                      }) => (
                        <tr
                          key={transaction.id}
                          className="border-b border-border hover:bg-muted/25 transition-colors"
                        >
                          <td className="p-4 text-foreground">
                            <div>
                              <p className="text-sm">
                                {transaction.created_at
                                  ? new Date(
                                      transaction.created_at
                                    ).toLocaleDateString()
                                  : "N/A"}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {transaction.created_at
                                  ? new Date(
                                      transaction.created_at
                                    ).toLocaleTimeString()
                                  : "N/A"}
                              </p>
                            </div>
                          </td>
                          <td className="p-4">
                            <span
                              className={`px-2 py-1 rounded-full text-xs font-medium ${
                                transaction.transaction_type === "buy"
                                  ? "bg-success/10 text-success"
                                  : "bg-danger/10 text-danger"
                              }`}
                            >
                              {transaction.transaction_type.toUpperCase()}
                            </span>
                          </td>
                          <td className="p-4 text-foreground font-medium">
                            {transaction.symbol}
                          </td>
                          <td className="p-4 text-foreground">
                            {transaction.quantity}
                          </td>
                          <td className="p-4 text-foreground">
                            {formatCurrency(transaction.price)}
                          </td>
                          <td className="p-4 text-foreground font-medium">
                            {formatCurrency(transaction.total_amount)}
                          </td>
                        </tr>
                      )
                    )}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-32 text-muted-foreground">
              <p className="text-sm">No recent transactions</p>
            </div>
          )}
        </div>

        {/* Holdings Table */}
        <div className="bg-card rounded-lg border border-border overflow-hidden">
          <div className="p-6 border-b border-border">
            <h3 className="text-lg font-semibold text-foreground">Holdings</h3>
          </div>
          {portfolioLoading ? (
            <div className="flex items-center justify-center h-48">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : holdings.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-muted-foreground">
              <p className="text-lg font-medium mb-2">No holdings yet</p>
              <p className="text-sm">Start trading to build your portfolio</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">
                      Symbol
                    </th>
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">
                      Quantity
                    </th>
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">
                      Avg Price
                    </th>
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">
                      Current Price
                    </th>
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">
                      Total Value
                    </th>
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">
                      Day Change
                    </th>
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">
                      Total Gain/Loss
                    </th>
                    <th className="text-left p-4 text-sm font-medium text-muted-foreground">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {holdings.map((holding, index) => (
                    <tr
                      key={`${holding.symbol}-${index}`}
                      className="border-b border-border hover:bg-muted/25 transition-colors"
                    >
                      <td className="p-4">
                        <div>
                          <p className="font-medium text-foreground">
                            {holding.symbol}
                          </p>
                          <p className="text-sm text-muted-foreground">Stock</p>
                        </div>
                      </td>
                      <td className="p-4 text-foreground">
                        {holding.quantity}
                      </td>
                      <td className="p-4 text-foreground">
                        {formatCurrency(holding.average_price)}
                      </td>
                      <td className="p-4 text-foreground">
                        {formatCurrency(holding.current_price)}
                      </td>
                      <td className="p-4 text-foreground font-medium">
                        {formatCurrency(holding.total_value)}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center text-muted-foreground">
                          <span className="text-sm">N/A</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <div
                          className={`${
                            holding.unrealized_gain_loss >= 0
                              ? "text-success"
                              : "text-danger"
                          }`}
                        >
                          <p className="font-medium">
                            {formatCurrency(holding.unrealized_gain_loss)}
                          </p>
                          <p className="text-sm">
                            (
                            {formatPercent(
                              holding.unrealized_gain_loss_percent
                            )}
                            )
                          </p>
                        </div>
                      </td>
                      <td className="p-4">
                        <div
                          onClick={() => setSelectedSymbol(holding.symbol)}
                          className="cursor-pointer"
                        >
                          <TradeButtons />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
