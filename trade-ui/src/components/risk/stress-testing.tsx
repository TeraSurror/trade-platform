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

  // Mock scenarios data
  const mockScenarios: StressTestScenario[] = [
    {
      id: '1',
      name: 'Market Crash 2008',
      description: 'Simulates conditions similar to the 2008 financial crisis with severe market downturn',
      market_shock: -35,
      volatility_multiplier: 2.5,
      correlation_adjustment: 0.85
    },
    {
      id: '2',
      name: 'Tech Bubble Burst',
      description: 'Technology sector collapse scenario with high correlation among tech stocks',
      market_shock: -25,
      volatility_multiplier: 1.8,
      correlation_adjustment: 0.75
    },
    {
      id: '3',
      name: 'Interest Rate Shock',
      description: 'Sudden 300 basis point increase in interest rates affecting all asset classes',
      market_shock: -15,
      volatility_multiplier: 1.5,
      correlation_adjustment: 0.65
    },
    {
      id: '4',
      name: 'Geopolitical Crisis',
      description: 'Major geopolitical event causing flight to safety and market uncertainty',
      market_shock: -20,
      volatility_multiplier: 2.0,
      correlation_adjustment: 0.70
    },
    {
      id: '5',
      name: 'Inflation Spike',
      description: 'Unexpected inflation surge leading to monetary policy tightening',
      market_shock: -12,
      volatility_multiplier: 1.4,
      correlation_adjustment: 0.60
    },
    {
      id: '6',
      name: 'Black Swan Event',
      description: 'Extreme tail risk scenario with unprecedented market conditions',
      market_shock: -45,
      volatility_multiplier: 3.0,
      correlation_adjustment: 0.90
    }
  ];

  // Mock results data
  const mockResults: StressTestResult[] = [
    {
      scenario_id: '1',
      scenario_name: 'Market Crash 2008',
      portfolio_value_before: 850000,
      portfolio_value_after: 552500,
      pnl_impact: -297500,
      pnl_impact_percent: -35.0,
      var_impact: 180000,
      holdings_impact: [
        { symbol: 'AAPL', value_before: 150000, value_after: 97500, impact: -52500, impact_percent: -35.0 },
        { symbol: 'MSFT', value_before: 120000, value_after: 78000, impact: -42000, impact_percent: -35.0 },
        { symbol: 'GOOGL', value_before: 100000, value_after: 65000, impact: -35000, impact_percent: -35.0 },
        { symbol: 'TSLA', value_before: 80000, value_after: 52000, impact: -28000, impact_percent: -35.0 }
      ],
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
    },
    {
      scenario_id: '2',
      scenario_name: 'Tech Bubble Burst',
      portfolio_value_before: 850000,
      portfolio_value_after: 637500,
      pnl_impact: -212500,
      pnl_impact_percent: -25.0,
      var_impact: 125000,
      holdings_impact: [
        { symbol: 'AAPL', value_before: 150000, value_after: 112500, impact: -37500, impact_percent: -25.0 },
        { symbol: 'MSFT', value_before: 120000, value_after: 90000, impact: -30000, impact_percent: -25.0 },
        { symbol: 'GOOGL', value_before: 100000, value_after: 75000, impact: -25000, impact_percent: -25.0 },
        { symbol: 'TSLA', value_before: 80000, value_after: 60000, impact: -20000, impact_percent: -25.0 }
      ],
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString()
    }
  ];

  useEffect(() => {
    fetchScenarios();
  }, []);

  const fetchScenarios = async () => {
    try {
      // Use mock data instead of API call
      setTimeout(() => {
        setScenarios(mockScenarios);
        setResults(mockResults);
        setLoading(false);
      }, 1000);

      // Original API call (commented out for mock data)
      // const data = await RiskApiService.getStressTestScenarios();
      // setScenarios(data.scenarios);
    } catch (error) {
      console.error('Failed to fetch scenarios:', error);
      setLoading(false);
    }
  };

  const runStressTest = async (scenarioId: string) => {
    try {
      setRunningTest(scenarioId);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Find the scenario being run
      const scenario = scenarios.find(s => s.id === scenarioId);
      if (!scenario) return;

      // Generate mock result based on scenario
      const portfolioValue = 850000;
      const impactPercent = scenario.market_shock;
      const newPortfolioValue = portfolioValue * (1 + impactPercent / 100);
      
      const mockResult: StressTestResult = {
        scenario_id: scenarioId,
        scenario_name: scenario.name,
        portfolio_value_before: portfolioValue,
        portfolio_value_after: newPortfolioValue,
        pnl_impact: newPortfolioValue - portfolioValue,
        pnl_impact_percent: impactPercent,
        var_impact: Math.abs(impactPercent) * 5000, // Mock VaR calculation
        holdings_impact: [
          { symbol: 'AAPL', value_before: 150000, value_after: 150000 * (1 + impactPercent / 100), impact: 150000 * (impactPercent / 100), impact_percent: impactPercent },
          { symbol: 'MSFT', value_before: 120000, value_after: 120000 * (1 + impactPercent / 100), impact: 120000 * (impactPercent / 100), impact_percent: impactPercent },
          { symbol: 'GOOGL', value_before: 100000, value_after: 100000 * (1 + impactPercent / 100), impact: 100000 * (impactPercent / 100), impact_percent: impactPercent },
          { symbol: 'TSLA', value_before: 80000, value_after: 80000 * (1 + impactPercent / 100), impact: 80000 * (impactPercent / 100), impact_percent: impactPercent }
        ],
        timestamp: new Date().toISOString()
      };
      
      // Add result to the beginning of the results array
      setResults(prev => [mockResult, ...prev.slice(0, 9)]); // Keep last 10 results

      // Original API call (commented out for mock data)
      // const data = await RiskApiService.runStressTest(scenarioId);
      // setResults(prev => [data.result, ...prev.slice(0, 9)]);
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