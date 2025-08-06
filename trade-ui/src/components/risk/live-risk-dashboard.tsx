'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { RefreshCw, AlertCircle, CheckCircle, XCircle } from 'lucide-react';
import { RiskMetrics, RiskBreach, RiskLimit } from '@/types';
import { RiskApiService } from '@/lib/risk-api';

export function LiveRiskDashboard() {
  const [metrics, setMetrics] = useState<RiskMetrics | null>(null);
  const [breaches, setBreaches] = useState<RiskBreach[]>([]);
  const [limits, setLimits] = useState<RiskLimit[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  const fetchRiskData = async () => {
    try {
      setLoading(true);
      
      // Fetch all risk data in parallel
      const [metricsData, breachesData, limitsData] = await Promise.all([
        RiskApiService.getRiskMetrics(),
        RiskApiService.getRiskBreaches(),
        RiskApiService.getRiskLimits(),
      ]);

      setMetrics(metricsData.metrics);
      setBreaches(breachesData.breaches);
      setLimits(limitsData.limits);
      setLastUpdate(new Date());
    } catch (error) {
      console.error('Failed to fetch risk data:', error);
    } finally {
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
      case 'critical': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-blue-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ok': return 'text-green-500';
      case 'warning': return 'text-yellow-500';
      case 'breach': return 'text-red-500';
      default: return 'text-gray-500';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'ok': return <CheckCircle className="h-4 w-4" />;
      case 'warning': return <AlertCircle className="h-4 w-4" />;
      case 'breach': return <XCircle className="h-4 w-4" />;
      default: return <AlertCircle className="h-4 w-4" />;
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
        <Button onClick={fetchRiskData} disabled={loading} variant="outline" size="sm">
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Risk Metrics Grid */}
      {metrics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Value at Risk</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="text-lg font-bold text-red-500">${metrics.var_1d.toLocaleString()}</div>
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
              <div className={`text-lg font-bold ${metrics.current_pnl >= 0 ? 'text-green-500' : 'text-red-500'}`}>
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
              <div className="text-lg font-bold">${metrics.total_exposure.toLocaleString()}</div>
              <div className="text-xs text-muted-foreground">
                Max Drawdown: ${metrics.max_drawdown.toLocaleString()}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Risk Limits */}
      <Card>
        <CardHeader>
          <CardTitle>Risk Limits & Utilization</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {limits.map((limit) => (
              <div key={limit.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className={getStatusColor(limit.status)}>
                    {getStatusIcon(limit.status)}
                  </div>
                  <div>
                    <div className="font-medium">
                      {limit.type.replace('_', ' ').toUpperCase()}
                      {limit.symbol && ` - ${limit.symbol}`}
                      {limit.sector && ` - ${limit.sector}`}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      ${limit.current_value.toLocaleString()} / ${limit.limit_value.toLocaleString()}
                    </div>
                  </div>
                </div>
                <div className="text-right space-y-1">
                  <div className="text-sm font-medium">
                    {limit.utilization_percent.toFixed(1)}%
                  </div>
                  <Progress 
                    value={Math.min(limit.utilization_percent, 100)} 
                    className="w-24"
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
              {breaches.filter(b => !b.resolved).map((breach) => (
                <div key={breach.id} className="flex items-start justify-between p-3 border rounded-lg">
                  <div className="flex items-start space-x-3">
                    <Badge className={getSeverityColor(breach.severity)}>
                      {breach.severity.toUpperCase()}
                    </Badge>
                    <div>
                      <div className="font-medium">{breach.message}</div>
                      <div className="text-sm text-muted-foreground">
                        {breach.symbol && `Symbol: ${breach.symbol} • `}
                        Threshold: {breach.threshold} • Actual: {breach.actual_value}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(breach.timestamp).toLocaleString()}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}