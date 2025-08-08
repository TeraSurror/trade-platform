"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { RefreshCw, AlertCircle, CheckCircle, XCircle } from "lucide-react";
import { RiskMetrics, RiskBreach, RiskLimit } from "@/types";
import { RiskApiService } from "@/lib/risk-api";

export function LiveRiskDashboard() {
  const [metrics, setMetrics] = useState<RiskMetrics | null>(null);
  const [breaches, setBreaches] = useState<RiskBreach[]>([]);
  const [limits, setLimits] = useState<RiskLimit[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  // Mock data for demonstration
  const mockMetrics: RiskMetrics = {
    var_1d: 45000,
    var_5d: 125000,
    var_10d: 180000,
    current_pnl: 12500,
    daily_pnl: -3200,
    total_exposure: 850000,
    max_drawdown: 67000,
    sharpe_ratio: 1.34,
    beta: 1.12,
    volatility: 18.5,
    last_updated: new Date().toISOString(),
  };

  const mockBreaches: RiskBreach[] = [
    {
      id: "1",
      type: "concentration",
      severity: "high",
      symbol: "AAPL",
      threshold: 15,
      actual_value: 18.5,
      message: "Position concentration limit exceeded for AAPL",
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      resolved: false,
    },
    {
      id: "2",
      type: "var_limit",
      severity: "medium",
      threshold: 40000,
      actual_value: 45000,
      message: "Daily VaR limit exceeded",
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
      resolved: false,
    },
    {
      id: "3",
      type: "drawdown",
      severity: "critical",
      symbol: "TSLA",
      threshold: 50000,
      actual_value: 67000,
      message: "Maximum drawdown threshold breached",
      timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
      resolved: false,
    },
  ];

  const mockLimits: RiskLimit[] = [
    {
      id: "1",
      type: "var",
      limit_value: 50000,
      current_value: 45000,
      utilization_percent: 90,
      status: "warning",
    },
    {
      id: "2",
      type: "position_size",
      symbol: "AAPL",
      limit_value: 100000,
      current_value: 85000,
      utilization_percent: 85,
      status: "warning",
    },
    {
      id: "3",
      type: "concentration",
      symbol: "MSFT",
      limit_value: 15,
      current_value: 12.5,
      utilization_percent: 83.3,
      status: "ok",
    },
    {
      id: "4",
      type: "sector_exposure",
      sector: "Technology",
      limit_value: 40,
      current_value: 45,
      utilization_percent: 112.5,
      status: "breach",
    },
    {
      id: "5",
      type: "position_size",
      symbol: "GOOGL",
      limit_value: 75000,
      current_value: 62000,
      utilization_percent: 82.7,
      status: "ok",
    },
  ];

  const fetchRiskData = async () => {
    try {
      setLoading(true);

      // Use mock data instead of API calls for demonstration
      setTimeout(() => {
        setMetrics(mockMetrics);
        setBreaches(mockBreaches);
        setLimits(mockLimits);
        setLastUpdate(new Date());
        setLoading(false);
      }, 1000);

      // Original API calls (commented out for mock data)
      // const [metricsData, breachesData, limitsData] = await Promise.all([
      //   RiskApiService.getRiskMetrics(),
      //   RiskApiService.getRiskBreaches(),
      //   RiskApiService.getRiskLimits(),
      // ]);
      // setMetrics(metricsData.metrics);
      // setBreaches(breachesData.breaches);
      // setLimits(limitsData.limits);
      // setLastUpdate(new Date());
    } catch (error) {
      console.error("Failed to fetch risk data:", error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRiskData();
    const interval = setInterval(fetchRiskData, 30000); // Update every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical":
        return "bg-red-500";
      case "high":
        return "bg-orange-500";
      case "medium":
        return "bg-yellow-500";
      case "low":
        return "bg-blue-500";
      default:
        return "bg-gray-500";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ok":
        return "text-green-500";
      case "warning":
        return "text-yellow-500";
      case "breach":
        return "text-red-500";
      default:
        return "text-gray-500";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "ok":
        return <CheckCircle className="h-4 w-4" />;
      case "warning":
        return <AlertCircle className="h-4 w-4" />;
      case "breach":
        return <XCircle className="h-4 w-4" />;
      default:
        return <AlertCircle className="h-4 w-4" />;
    }
  };

  if (loading && !metrics) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with refresh */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Live Risk Dashboard</h2>
          <p className="text-sm text-muted-foreground">
            Last updated: {lastUpdate.toLocaleTimeString()}
          </p>
        </div>
        <Button
          onClick={fetchRiskData}
          disabled={loading}
          variant="outline"
          size="sm"
        >
          <RefreshCw
            className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`}
          />
          Refresh
        </Button>
      </div>

      {/* Risk Metrics Grid */}
      {metrics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">
                Value at Risk
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="text-lg font-bold text-red-500">
                ${metrics.var_1d.toLocaleString()}
              </div>
              <div className="text-xs text-muted-foreground space-y-1">
                <div>5D: ${metrics.var_5d.toLocaleString()}</div>
                <div>10D: ${metrics.var_10d.toLocaleString()}</div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">P&L Metrics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div
                className={`text-lg font-bold ${
                  metrics.current_pnl >= 0 ? "text-green-500" : "text-red-500"
                }`}
              >
                ${metrics.current_pnl.toLocaleString()}
              </div>
              <div className="text-xs text-muted-foreground">
                Daily: ${metrics.daily_pnl.toLocaleString()}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Risk Ratios</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="text-lg font-bold">{metrics.sharpe_ratio}</div>
              <div className="text-xs text-muted-foreground space-y-1">
                <div>Beta: {metrics.beta}</div>
                <div>Volatility: {metrics.volatility}%</div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Exposure</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="text-lg font-bold">
                ${metrics.total_exposure.toLocaleString()}
              </div>
              <div className="text-xs text-muted-foreground">
                Max Drawdown: ${metrics.max_drawdown.toLocaleString()}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Risk Alerts */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <AlertCircle className="h-5 w-5 text-orange-500" />
            <span>Risk Alerts</span>
            <Badge variant="secondary" className="ml-2">
              {mockBreaches.filter((b) => !b.resolved).length} Active
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 border rounded-lg bg-red-900/20 border-red-800/30">
              <div className="flex items-center space-x-3">
                <div className="h-2 w-2 bg-red-500 rounded-full animate-pulse"></div>
                <div>
                  <div className="font-medium text-red-300">
                    High Volatility Alert
                  </div>
                  <div className="text-sm text-red-400">
                    Portfolio volatility increased to 18.5% (threshold: 15%)
                  </div>
                  <div className="text-xs text-red-500">2 minutes ago</div>
                </div>
              </div>
              <Badge className="bg-red-600 text-white">CRITICAL</Badge>
            </div>

            <div className="flex items-center justify-between p-3 border rounded-lg bg-orange-900/20 border-orange-800/30">
              <div className="flex items-center space-x-3">
                <div className="h-2 w-2 bg-orange-500 rounded-full animate-pulse"></div>
                <div>
                  <div className="font-medium text-orange-300">
                    Correlation Spike
                  </div>
                  <div className="text-sm text-orange-400">
                    Tech sector correlation increased to 0.85 (threshold: 0.75)
                  </div>
                  <div className="text-xs text-orange-500">15 minutes ago</div>
                </div>
              </div>
              <Badge className="bg-orange-600 text-white">HIGH</Badge>
            </div>

            <div className="flex items-center justify-between p-3 border rounded-lg bg-yellow-900/20 border-yellow-800/30">
              <div className="flex items-center space-x-3">
                <div className="h-2 w-2 bg-yellow-500 rounded-full"></div>
                <div>
                  <div className="font-medium text-yellow-300">
                    Market Hours Alert
                  </div>
                  <div className="text-sm text-yellow-400">
                    After-hours trading detected with increased risk exposure
                  </div>
                  <div className="text-xs text-yellow-500">1 hour ago</div>
                </div>
              </div>
              <Badge className="bg-yellow-600 text-white">MEDIUM</Badge>
            </div>

            <div className="flex items-center justify-between p-3 border rounded-lg bg-blue-900/20 border-blue-800/30">
              <div className="flex items-center space-x-3">
                <div className="h-2 w-2 bg-blue-500 rounded-full"></div>
                <div>
                  <div className="font-medium text-blue-300">
                    Model Recalibration
                  </div>
                  <div className="text-sm text-blue-400">
                    Risk models updated with latest market data
                  </div>
                  <div className="text-xs text-blue-500">3 hours ago</div>
                </div>
              </div>
              <Badge className="bg-blue-600 text-white">INFO</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Risk Limits */}
      <Card>
        <CardHeader>
          <CardTitle>Risk Limits & Utilization</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {limits.map((limit) => (
              <div
                key={limit.id}
                className="flex items-center justify-between p-3 border rounded-lg"
              >
                <div className="flex items-center space-x-3">
                  <div className={getStatusColor(limit.status)}>
                    {getStatusIcon(limit.status)}
                  </div>
                  <div>
                    <div className="font-medium">
                      {limit.type.replace("_", " ").toUpperCase()}
                      {limit.symbol && ` - ${limit.symbol}`}
                      {limit.sector && ` - ${limit.sector}`}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      ${limit.current_value.toLocaleString()} / $
                      {limit.limit_value.toLocaleString()}
                    </div>
                  </div>
                </div>
                <div className="text-right space-y-1">
                  <div className="text-sm font-medium">
                    {limit.utilization_percent.toFixed(1)}%
                  </div>
                  <Progress
                    value={Math.min(limit.utilization_percent, 100)}
                    className={`w-24 ${
                      limit.utilization_percent > 100
                        ? "[&>div]:bg-red-500"
                        : limit.utilization_percent > 85
                        ? "[&>div]:bg-orange-500"
                        : "[&>div]:bg-green-500"
                    }`}
                  />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Active Breaches */}
      <Card>
        <CardHeader>
          <CardTitle>Active Risk Breaches</CardTitle>
        </CardHeader>
        <CardContent>
          {breaches.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <CheckCircle className="h-12 w-12 mx-auto mb-2 text-green-500" />
              No active risk breaches
            </div>
          ) : (
            <div className="space-y-3">
              {breaches
                .filter((b) => !b.resolved)
                .map((breach) => (
                  <div
                    key={breach.id}
                    className="flex items-start justify-between p-3 border rounded-lg"
                  >
                    <div className="flex items-start space-x-3">
                      <Badge className={getSeverityColor(breach.severity)}>
                        {breach.severity.toUpperCase()}
                      </Badge>
                      <div className="flex-1">
                        <div className="font-medium">{breach.message}</div>
                        <div className="text-sm text-muted-foreground">
                          {breach.symbol && `Symbol: ${breach.symbol} • `}
                          Threshold:{" "}
                          {typeof breach.threshold === "number" &&
                          breach.threshold > 1000
                            ? `$${breach.threshold.toLocaleString()}`
                            : `${breach.threshold}${
                                breach.type === "concentration" ? "%" : ""
                              }`}{" "}
                          • Actual:{" "}
                          {typeof breach.actual_value === "number" &&
                          breach.actual_value > 1000
                            ? `$${breach.actual_value.toLocaleString()}`
                            : `${breach.actual_value}${
                                breach.type === "concentration" ? "%" : ""
                              }`}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {new Date(breach.timestamp).toLocaleString()}
                        </div>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-xs"
                      onClick={() => {
                        // Mock resolve action
                        setBreaches((prev) =>
                          prev.map((b) =>
                            b.id === breach.id
                              ? {
                                  ...b,
                                  resolved: true,
                                  resolved_at: new Date().toISOString(),
                                }
                              : b
                          )
                        );
                      }}
                    >
                      Resolve
                    </Button>
                  </div>
                ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
