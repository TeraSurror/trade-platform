'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Play, BarChart3, TrendingDown, AlertTriangle, Activity } from 'lucide-react';
import { StressTestScenario, StressTestResult } from '@/types';
import { RiskApiService } from '@/lib/risk-api';

export function StressTesting() {
  const [scenarios, setScenarios] = useState<StressTestScenario[]>([]);
  const [results, setResults] = useState<StressTestResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [runningTest, setRunningTest] = useState<string | null>(null);

  useEffect(() => {
    fetchScenarios();
  }, []);

  const fetchScenarios = async () => {
    try {
      const data = await RiskApiService.getStressTestScenarios();
      setScenarios(data.scenarios);
    } catch (error) {
      console.error('Failed to fetch scenarios:', error);
    } finally {
      setLoading(false);
    }
  };

  const runStressTest = async (scenarioId: string) => {
    try {
      setRunningTest(scenarioId);
      const data = await RiskApiService.runStressTest(scenarioId);
      
      // Add result to the beginning of the results array
      setResults(prev => [data.result, ...prev.slice(0, 9)]); // Keep last 10 results
    } catch (error) {
      console.error('Failed to run stress test:', error);
    } finally {
      setRunningTest(null);
    }
  };

  const getImpactColor = (impact: number) => {
    if (impact >= 0) return 'text-green-500';
    if (impact > -5) return 'text-yellow-500';
    if (impact > -15) return 'text-orange-500';
    return 'text-red-500';
  };

  const getImpactSeverity = (impact: number) => {
    if (impact >= 0) return 'Low';
    if (impact > -5) return 'Medium';
    if (impact > -15) return 'High';
    return 'Critical';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold">Stress Testing</h2>
        <p className="text-muted-foreground">
          Analyze portfolio performance under various market scenarios
        </p>
      </div>

      <Tabs defaultValue="scenarios" className="space-y-4">
        <TabsList>
          <TabsTrigger value="scenarios">Test Scenarios</TabsTrigger>
          <TabsTrigger value="results">Test Results</TabsTrigger>
          <TabsTrigger value="analytics">Risk Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="scenarios" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {scenarios.map((scenario) => (
              <Card key={scenario.id} className="relative">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{scenario.name}</CardTitle>
                    <Button
                      onClick={() => runStressTest(scenario.id)}
                      disabled={runningTest === scenario.id}
                      size="sm"
                    >
                      {runningTest === scenario.id ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      ) : (
                        <Play className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-muted-foreground">{scenario.description}</p>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Market Shock:</span>
                      <span className={getImpactColor(scenario.market_shock)}>
                        {scenario.market_shock > 0 ? '+' : ''}{scenario.market_shock}%
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Volatility Multiplier:</span>
                      <span>{scenario.volatility_multiplier}x</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Correlation Adjustment:</span>
                      <span>{scenario.correlation_adjustment}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="results" className="space-y-4">
          {results.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <BarChart3 className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">
                  No stress test results yet. Run a scenario to see results here.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {results.map((result, index) => (
                <Card key={`${result.scenario_id}-${result.timestamp}`}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-lg">{result.scenario_name}</CardTitle>
                        <p className="text-sm text-muted-foreground">
                          {new Date(result.timestamp).toLocaleString()}
                        </p>
                      </div>
                      <Badge variant={result.pnl_impact_percent < -10 ? "destructive" : result.pnl_impact_percent < -5 ? "secondary" : "default"}>
                        {getImpactSeverity(result.pnl_impact_percent)} Impact
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Summary Metrics */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="text-center">
                        <div className="text-sm text-muted-foreground">Portfolio Value</div>
                        <div className="text-lg font-bold">
                          ${result.portfolio_value_after.toLocaleString()}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          From ${result.portfolio_value_before.toLocaleString()}
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm text-muted-foreground">P&L Impact</div>
                        <div className={`text-lg font-bold ${getImpactColor(result.pnl_impact)}`}>
                          ${result.pnl_impact.toLocaleString()}
                        </div>
                        <div className={`text-xs ${getImpactColor(result.pnl_impact_percent)}`}>
                          {result.pnl_impact_percent > 0 ? '+' : ''}{result.pnl_impact_percent.toFixed(1)}%
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm text-muted-foreground">VaR Impact</div>
                        <div className="text-lg font-bold text-red-500">
                          ${result.var_impact.toLocaleString()}
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm text-muted-foreground">Holdings</div>
                        <div className="text-lg font-bold">
                          {result.holdings_impact.length}
                        </div>
                        <div className="text-xs text-muted-foreground">Affected</div>
                      </div>
                    </div>

                    {/* Holdings Impact */}
                    <div>
                      <h4 className="font-medium mb-3">Holdings Impact</h4>
                      <div className="space-y-2">
                        {result.holdings_impact.map((holding) => (
                          <div key={holding.symbol} className="flex items-center justify-between p-2 bg-muted/50 rounded">
                            <div className="flex items-center space-x-3">
                              <Badge variant="outline">{holding.symbol}</Badge>
                              <div className="text-sm">
                                ${holding.value_before.toLocaleString()} → ${holding.value_after.toLocaleString()}
                              </div>
                            </div>
                            <div className="text-right">
                              <div className={`text-sm font-medium ${getImpactColor(holding.impact)}`}>
                                ${holding.impact.toLocaleString()}
                              </div>
                              <div className={`text-xs ${getImpactColor(holding.impact_percent)}`}>
                                {holding.impact_percent > 0 ? '+' : ''}{holding.impact_percent.toFixed(1)}%
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          {results.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <Activity className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">
                  Run stress tests to generate risk analytics and insights.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Scenario Comparison */}
              <Card>
                <CardHeader>
                  <CardTitle>Scenario Impact Comparison</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {results.slice(0, 5).map((result) => (
                      <div key={`${result.scenario_id}-${result.timestamp}`} className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>{result.scenario_name}</span>
                          <span className={getImpactColor(result.pnl_impact_percent)}>
                            {result.pnl_impact_percent.toFixed(1)}%
                          </span>
                        </div>
                        <Progress 
                          value={Math.abs(result.pnl_impact_percent)} 
                          className="h-2"
                        />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Risk Concentration */}
              <Card>
                <CardHeader>
                  <CardTitle>Risk Concentration Analysis</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Worst Case Scenario</span>
                      <Badge variant="destructive">
                        {results.length > 0 && 
                          results.reduce((worst, current) => 
                            current.pnl_impact_percent < worst.pnl_impact_percent ? current : worst
                          ).scenario_name
                        }
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Average Impact</span>
                      <span className="font-medium">
                        {results.length > 0 && 
                          (results.reduce((sum, r) => sum + r.pnl_impact_percent, 0) / results.length).toFixed(1)
                        }%
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Most Vulnerable Asset</span>
                      <Badge variant="outline">
                        {results.length > 0 && results[0].holdings_impact.length > 0 &&
                          results[0].holdings_impact.reduce((worst, current) => 
                            current.impact_percent < worst.impact_percent ? current : worst
                          ).symbol
                        }
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Historical Stress Performance */}
              <Card className="md:col-span-2">
                <CardHeader>
                  <CardTitle>Stress Test History</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {results.map((result, index) => (
                      <div key={`${result.scenario_id}-${result.timestamp}`} 
                           className="flex items-center justify-between p-2 border rounded">
                        <div className="flex items-center space-x-3">
                          <Badge variant="outline">{result.scenario_name}</Badge>
                          <span className="text-sm text-muted-foreground">
                            {new Date(result.timestamp).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex items-center space-x-4">
                          <span className={`text-sm font-medium ${getImpactColor(result.pnl_impact_percent)}`}>
                            {result.pnl_impact_percent > 0 ? '+' : ''}{result.pnl_impact_percent.toFixed(1)}%
                          </span>
                          <Badge variant={result.pnl_impact_percent < -10 ? "destructive" : result.pnl_impact_percent < -5 ? "secondary" : "default"}>
                            {getImpactSeverity(result.pnl_impact_percent)}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}