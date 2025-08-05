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
import { TrendingUp, TrendingDown } from "lucide-react";
import { formatCurrency, formatPercent } from "@/lib/utils";
import { PortfolioHolding } from "@/types";

const mockHoldings: PortfolioHolding[] = [
  {
    id: "1",
    symbol: "AAPL",
    name: "Apple Inc.",
    quantity: 50,
    averagePrice: 150.0,
    currentPrice: 175.43,
    totalValue: 8771.5,
    dayChange: 107.5,
    dayChangePercent: 1.24,
    totalGainLoss: 1271.5,
    totalGainLossPercent: 16.95,
    sector: "Technology",
  },
  {
    id: "2",
    symbol: "MSFT",
    name: "Microsoft Corporation",
    quantity: 25,
    averagePrice: 320.0,
    currentPrice: 338.11,
    totalValue: 8452.75,
    dayChange: -30.75,
    dayChangePercent: -0.36,
    totalGainLoss: 452.75,
    totalGainLossPercent: 5.66,
    sector: "Technology",
  },
  {
    id: "3",
    symbol: "GOOGL",
    name: "Alphabet Inc.",
    quantity: 30,
    averagePrice: 120.0,
    currentPrice: 125.37,
    totalValue: 3761.1,
    dayChange: 26.1,
    dayChangePercent: 0.7,
    totalGainLoss: 161.1,
    totalGainLossPercent: 4.48,
    sector: "Technology",
  },
];

const sectorData = [
  { name: "Technology", value: 85, color: "#10b981" },
  { name: "Healthcare", value: 10, color: "#3b82f6" },
  { name: "Finance", value: 5, color: "#f59e0b" },
];

export default function Portfolio() {
  const { data: holdings = mockHoldings } = useQuery({
    queryKey: ["portfolio-holdings"],
    queryFn: async () => mockHoldings,
  });

  const totalValue = holdings.reduce(
    (sum, holding) => sum + holding.totalValue,
    0
  );
  const totalGainLoss = holdings.reduce(
    (sum, holding) => sum + holding.totalGainLoss,
    0
  );
  const totalGainLossPercent =
    (totalGainLoss / (totalValue - totalGainLoss)) * 100;

  return (
    <div className="p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Portfolio</h1>
          <p className="text-muted-foreground mt-2">
            Track your investments and performance
          </p>
        </div>

        {/* Portfolio Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-card rounded-lg border border-border p-6">
            <h3 className="text-sm font-medium text-muted-foreground mb-2">
              Total Value
            </h3>
            <p className="text-2xl font-bold text-foreground">
              {formatCurrency(totalValue)}
            </p>
          </div>
          <div className="bg-card rounded-lg border border-border p-6">
            <h3 className="text-sm font-medium text-muted-foreground mb-2">
              Total Gain/Loss
            </h3>
            <p
              className={`text-2xl font-bold ${
                totalGainLoss >= 0 ? "text-success" : "text-danger"
              }`}
            >
              {formatCurrency(totalGainLoss)}
            </p>
            <p
              className={`text-sm ${
                totalGainLoss >= 0 ? "text-success" : "text-danger"
              }`}
            >
              {formatPercent(totalGainLossPercent)}
            </p>
          </div>
          <div className="bg-card rounded-lg border border-border p-6">
            <h3 className="text-sm font-medium text-muted-foreground mb-2">
              Holdings
            </h3>
            <p className="text-2xl font-bold text-foreground">
              {holdings.length}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Sector Allocation */}
          <div className="bg-card rounded-lg border border-border p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">
              Sector Allocation
            </h3>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={sectorData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={80}
                    dataKey="value"
                  >
                    {sectorData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2 mt-4">
              {sectorData.map((sector) => (
                <div
                  key={sector.name}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center">
                    <div
                      className="w-3 h-3 rounded-full mr-2"
                      style={{ backgroundColor: sector.color }}
                    />
                    <span className="text-sm text-foreground">
                      {sector.name}
                    </span>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {sector.value}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Performance Chart */}
          <div className="lg:col-span-2 bg-card rounded-lg border border-border p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">
              Holdings Performance
            </h3>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={holdings}>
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
                    tickFormatter={(value) => `${value}%`}
                  />
                  <Tooltip
                    formatter={(value) => [`${value}%`, "Gain/Loss"]}
                    labelStyle={{ color: "hsl(var(--foreground))" }}
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />
                  <Bar
                    dataKey="totalGainLossPercent"
                    fill="hsl(var(--primary))"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Holdings Table */}
        <div className="bg-card rounded-lg border border-border overflow-hidden">
          <div className="p-6 border-b border-border">
            <h3 className="text-lg font-semibold text-foreground">Holdings</h3>
          </div>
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
                </tr>
              </thead>
              <tbody>
                {holdings.map((holding) => (
                  <tr
                    key={holding.id}
                    className="border-b border-border hover:bg-muted/25"
                  >
                    <td className="p-4">
                      <div>
                        <p className="font-medium text-foreground">
                          {holding.symbol}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {holding.name}
                        </p>
                      </div>
                    </td>
                    <td className="p-4 text-foreground">{holding.quantity}</td>
                    <td className="p-4 text-foreground">
                      {formatCurrency(holding.averagePrice)}
                    </td>
                    <td className="p-4 text-foreground">
                      {formatCurrency(holding.currentPrice)}
                    </td>
                    <td className="p-4 text-foreground font-medium">
                      {formatCurrency(holding.totalValue)}
                    </td>
                    <td className="p-4">
                      <div
                        className={`flex items-center ${
                          holding.dayChange >= 0
                            ? "text-success"
                            : "text-danger"
                        }`}
                      >
                        {holding.dayChange >= 0 ? (
                          <TrendingUp className="w-4 h-4 mr-1" />
                        ) : (
                          <TrendingDown className="w-4 h-4 mr-1" />
                        )}
                        <span className="text-sm">
                          {formatCurrency(Math.abs(holding.dayChange))} (
                          {formatPercent(Math.abs(holding.dayChangePercent))})
                        </span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div
                        className={`${
                          holding.totalGainLoss >= 0
                            ? "text-success"
                            : "text-danger"
                        }`}
                      >
                        <p className="font-medium">
                          {formatCurrency(holding.totalGainLoss)}
                        </p>
                        <p className="text-sm">
                          ({formatPercent(holding.totalGainLossPercent)})
                        </p>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
