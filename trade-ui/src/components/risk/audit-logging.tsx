'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar, Search, Download, Filter, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { RiskBreach } from '@/types';

interface AuditLogEntry {
  id: string;
  timestamp: string;
  event_type: 'breach_detected' | 'breach_resolved' | 'limit_updated' | 'stress_test' | 'manual_override';
  severity: 'low' | 'medium' | 'high' | 'critical' | 'info';
  user_id: string;
  user_name: string;
  description: string;
  symbol?: string;
  old_value?: number;
  new_value?: number;
  metadata?: Record<string, any>;
}

export function AuditLogging() {
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [filteredLogs, setFilteredLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [eventTypeFilter, setEventTypeFilter] = useState<string>('all');

  // Mock audit log data
  const mockAuditLogs: AuditLogEntry[] = [
    {
      id: 'audit_001',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      event_type: 'breach_detected',
      severity: 'high',
      user_id: '1',
      user_name: 'System',
      description: 'VaR limit exceeded for AAPL position',
      symbol: 'AAPL',
      old_value: 5000,
      new_value: 5250,
      metadata: { threshold: 5000, actual: 5250, confidence: 0.95 }
    },
    {
      id: 'audit_002',
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
      event_type: 'limit_updated',
      severity: 'info',
      user_id: '1',
      user_name: 'John Doe',
      description: 'Updated position limit for TSLA',
      symbol: 'TSLA',
      old_value: 20000,
      new_value: 25000,
      metadata: { reason: 'Risk appetite increase' }
    },
    {
      id: 'audit_003',
      timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
      event_type: 'breach_resolved',
      severity: 'medium',
      user_id: '1',
      user_name: 'Jane Smith',
      description: 'Concentration breach resolved for TSLA',
      symbol: 'TSLA',
      old_value: 28.5,
      new_value: 24.0,
      metadata: { action: 'Position reduced', shares_sold: 100 }
    },
    {
      id: 'audit_004',
      timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
      event_type: 'stress_test',
      severity: 'info',
      user_id: '1',
      user_name: 'Risk Manager',
      description: 'Market crash stress test executed',
      metadata: { scenario: 'market_crash', portfolio_impact: -18.5 }
    },
    {
      id: 'audit_005',
      timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
      event_type: 'breach_detected',
      severity: 'critical',
      user_id: '1',
      user_name: 'System',
      description: 'Maximum drawdown limit exceeded',
      old_value: 10.0,
      new_value: 12.3,
      metadata: { threshold: 10.0, actual: 12.3, duration: '3 days' }
    },
    {
      id: 'audit_006',
      timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      event_type: 'manual_override',
      severity: 'high',
      user_id: '1',
      user_name: 'Risk Manager',
      description: 'Manual override applied to VaR calculation',
      metadata: { reason: 'Market volatility adjustment', override_factor: 1.2 }
    }
  ];

  useEffect(() => {
    // Simulate API call
    setLoading(true);
    setTimeout(() => {
      setAuditLogs(mockAuditLogs);
      setFilteredLogs(mockAuditLogs);
      setLoading(false);
    }, 1000);
  }, []);

  useEffect(() => {
    let filtered = auditLogs;

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(log => 
        log.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.symbol?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.user_name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply severity filter
    if (severityFilter !== 'all') {
      filtered = filtered.filter(log => log.severity === severityFilter);
    }

    // Apply event type filter
    if (eventTypeFilter !== 'all') {
      filtered = filtered.filter(log => log.event_type === eventTypeFilter);
    }

    setFilteredLogs(filtered);
  }, [auditLogs, searchTerm, severityFilter, eventTypeFilter]);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-blue-500';
      case 'info': return 'bg-gray-500';
      default: return 'bg-gray-500';
    }
  };

  const getEventIcon = (eventType: string) => {
    switch (eventType) {
      case 'breach_detected': return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'breach_resolved': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'limit_updated': return <Filter className="h-4 w-4 text-blue-500" />;
      case 'stress_test': return <Calendar className="h-4 w-4 text-purple-500" />;
      case 'manual_override': return <Clock className="h-4 w-4 text-orange-500" />;
      default: return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const exportLogs = () => {
    const csvContent = [
      ['Timestamp', 'Event Type', 'Severity', 'User', 'Description', 'Symbol', 'Old Value', 'New Value'].join(','),
      ...filteredLogs.map(log => [
        log.timestamp,
        log.event_type,
        log.severity,
        log.user_name,
        `"${log.description}"`,
        log.symbol || '',
        log.old_value || '',
        log.new_value || ''
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `risk_audit_logs_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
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
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Audit Logging</h2>
          <p className="text-muted-foreground">Risk-related actions timestamped and stored for compliance</p>
        </div>
        <Button onClick={exportLogs} variant="outline">
          <Download className="h-4 w-4 mr-2" />
          Export Logs
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search logs..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Severity</label>
              <Select value={severityFilter} onValueChange={setSeverityFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All severities" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Severities</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="info">Info</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Event Type</label>
              <Select value={eventTypeFilter} onValueChange={setEventTypeFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All events" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Events</SelectItem>
                  <SelectItem value="breach_detected">Breach Detected</SelectItem>
                  <SelectItem value="breach_resolved">Breach Resolved</SelectItem>
                  <SelectItem value="limit_updated">Limit Updated</SelectItem>
                  <SelectItem value="stress_test">Stress Test</SelectItem>
                  <SelectItem value="manual_override">Manual Override</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Audit Logs */}
      <Card>
        <CardHeader>
          <CardTitle>Audit Trail ({filteredLogs.length} entries)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {filteredLogs.map((log) => (
              <div key={log.id} className="flex items-start space-x-4 p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                <div className="flex-shrink-0 mt-1">
                  {getEventIcon(log.event_type)}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2 mb-1">
                    <Badge className={getSeverityColor(log.severity)}>
                      {log.severity.toUpperCase()}
                    </Badge>
                    <span className="text-sm font-medium">
                      {log.event_type.replace('_', ' ').toUpperCase()}
                    </span>
                    {log.symbol && (
                      <Badge variant="outline">{log.symbol}</Badge>
                    )}
                  </div>
                  
                  <p className="text-sm text-foreground mb-1">{log.description}</p>
                  
                  <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                    <span>{new Date(log.timestamp).toLocaleString()}</span>
                    <span>User: {log.user_name}</span>
                    {log.old_value !== undefined && log.new_value !== undefined && (
                      <span>
                        {log.old_value} → {log.new_value}
                      </span>
                    )}
                  </div>
                  
                  {log.metadata && Object.keys(log.metadata).length > 0 && (
                    <div className="mt-2 text-xs text-muted-foreground">
                      <details className="cursor-pointer">
                        <summary>Additional Details</summary>
                        <pre className="mt-1 p-2 bg-muted rounded text-xs overflow-x-auto">
                          {JSON.stringify(log.metadata, null, 2)}
                        </pre>
                      </details>
                    </div>
                  )}
                </div>
              </div>
            ))}
            
            {filteredLogs.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                No audit logs found matching the current filters.
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}