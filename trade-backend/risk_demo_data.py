"""
Demo data generator for risk management features
"""
import random
import math
from datetime import datetime, timedelta
from typing import List, Dict, Any

def generate_mock_portfolio_data(portfolio_value: float = 100000) -> Dict[str, Any]:
    """Generate mock portfolio data for risk calculations"""
    holdings = [
        {"symbol": "AAPL", "quantity": 100, "average_price": 150.0, "sector": "Technology"},
        {"symbol": "MSFT", "quantity": 80, "average_price": 280.0, "sector": "Technology"},
        {"symbol": "TSLA", "quantity": 50, "average_price": 200.0, "sector": "Automotive"},
        {"symbol": "GOOG", "quantity": 30, "average_price": 2500.0, "sector": "Technology"},
        {"symbol": "JPM", "quantity": 60, "average_price": 140.0, "sector": "Financial"},
    ]
    
    # Add current prices with some volatility
    for holding in holdings:
        price_change = random.uniform(-0.05, 0.05)  # ±5% daily change
        holding["current_price"] = holding["average_price"] * (1 + price_change)
        holding["total_value"] = holding["quantity"] * holding["current_price"]
        holding["total_cost"] = holding["quantity"] * holding["average_price"]
        holding["unrealized_gain_loss"] = holding["total_value"] - holding["total_cost"]
        holding["unrealized_gain_loss_percent"] = (holding["unrealized_gain_loss"] / holding["total_cost"]) * 100
    
    return {
        "holdings": holdings,
        "total_value": sum(h["total_value"] for h in holdings),
        "total_cost": sum(h["total_cost"] for h in holdings)
    }

def calculate_portfolio_var(returns: List[float], confidence_level: float = 0.95) -> float:
    """Calculate Value at Risk using historical simulation"""
    if not returns:
        return 0.0
    
    sorted_returns = sorted(returns)
    index = int((1 - confidence_level) * len(sorted_returns))
    return abs(sorted_returns[index]) if index < len(sorted_returns) else 0.0

def generate_risk_metrics(portfolio_value: float) -> Dict[str, Any]:
    """Generate comprehensive risk metrics"""
    # Generate mock daily returns for the past year
    daily_returns = []
    for _ in range(252):  # Trading days in a year
        daily_return = random.normalvariate(0.0008, 0.02)  # ~20% annual volatility
        daily_returns.append(daily_return)
    
    # Calculate VaR
    var_1d = calculate_portfolio_var(daily_returns, 0.95) * portfolio_value
    var_5d = var_1d * math.sqrt(5)
    var_10d = var_1d * math.sqrt(10)
    
    # Calculate other metrics
    volatility = math.sqrt(252) * (sum(r**2 for r in daily_returns) / len(daily_returns))**0.5
    sharpe_ratio = (sum(daily_returns) / len(daily_returns) * 252) / volatility
    
    return {
        "var_1d": round(var_1d, 2),
        "var_5d": round(var_5d, 2),
        "var_10d": round(var_10d, 2),
        "current_pnl": round(portfolio_value * random.uniform(-0.02, 0.03), 2),
        "daily_pnl": round(portfolio_value * random.uniform(-0.01, 0.015), 2),
        "total_exposure": round(portfolio_value, 2),
        "max_drawdown": round(portfolio_value * random.uniform(0.05, 0.15), 2),
        "sharpe_ratio": round(sharpe_ratio, 2),
        "beta": round(random.uniform(0.7, 1.3), 2),
        "volatility": round(volatility * 100, 2),
        "last_updated": datetime.now().isoformat()
    }

def generate_risk_breaches() -> List[Dict[str, Any]]:
    """Generate mock risk breaches"""
    breach_types = ["var_limit", "position_limit", "concentration", "drawdown"]
    severities = ["low", "medium", "high", "critical"]
    symbols = ["AAPL", "MSFT", "TSLA", "GOOG", "JPM"]
    
    breaches = []
    for i in range(random.randint(1, 5)):
        breach_type = random.choice(breach_types)
        severity = random.choice(severities)
        symbol = random.choice(symbols) if random.random() > 0.3 else None
        
        threshold = random.uniform(1000, 10000)
        actual_value = threshold * random.uniform(1.05, 1.5)  # Breach by 5-50%
        
        breach = {
            "id": f"breach_{i+1:03d}",
            "type": breach_type,
            "severity": severity,
            "symbol": symbol,
            "threshold": round(threshold, 2),
            "actual_value": round(actual_value, 2),
            "message": f"{breach_type.replace('_', ' ').title()} exceeded" + (f" for {symbol}" if symbol else ""),
            "timestamp": (datetime.now() - timedelta(hours=random.randint(1, 48))).isoformat(),
            "resolved": random.random() > 0.6,  # 40% chance of being resolved
        }
        
        if breach["resolved"]:
            breach["resolved_at"] = (datetime.now() - timedelta(hours=random.randint(0, 24))).isoformat()
        
        breaches.append(breach)
    
    return breaches

def generate_stress_test_scenarios() -> List[Dict[str, Any]]:
    """Generate predefined stress test scenarios"""
    return [
        {
            "id": "market_crash",
            "name": "Market Crash",
            "description": "Simulate a 20% market decline with increased volatility",
            "market_shock": -20.0,
            "volatility_multiplier": 2.0,
            "correlation_adjustment": 0.8
        },
        {
            "id": "tech_selloff",
            "name": "Tech Sector Selloff",
            "description": "Technology sector specific decline of 30%",
            "market_shock": -30.0,
            "volatility_multiplier": 1.5,
            "correlation_adjustment": 0.9
        },
        {
            "id": "interest_rate_shock",
            "name": "Interest Rate Shock",
            "description": "Sudden 2% increase in interest rates",
            "market_shock": -15.0,
            "volatility_multiplier": 1.8,
            "correlation_adjustment": 0.7
        },
        {
            "id": "mild_correction",
            "name": "Mild Market Correction",
            "description": "10% market correction with normal volatility",
            "market_shock": -10.0,
            "volatility_multiplier": 1.2,
            "correlation_adjustment": 0.95
        },
        {
            "id": "black_swan",
            "name": "Black Swan Event",
            "description": "Extreme market event with 40% decline",
            "market_shock": -40.0,
            "volatility_multiplier": 3.0,
            "correlation_adjustment": 0.95
        }
    ]

def calculate_stress_test_impact(portfolio_data: Dict, scenario: Dict) -> Dict[str, Any]:
    """Calculate the impact of a stress test scenario on the portfolio"""
    market_shock = scenario["market_shock"] / 100
    volatility_multiplier = scenario["volatility_multiplier"]
    
    portfolio_value_before = portfolio_data["total_value"]
    holdings_impact = []
    
    for holding in portfolio_data["holdings"]:
        # Apply sector-specific adjustments
        sector_multiplier = 1.0
        if holding["sector"] == "Technology" and scenario["id"] == "tech_selloff":
            sector_multiplier = 1.5
        elif holding["sector"] == "Financial" and scenario["id"] == "interest_rate_shock":
            sector_multiplier = 1.3
        
        # Calculate impact
        shock = market_shock * sector_multiplier
        value_before = holding["total_value"]
        value_after = value_before * (1 + shock)
        impact = value_after - value_before
        impact_percent = (impact / value_before) * 100
        
        holdings_impact.append({
            "symbol": holding["symbol"],
            "value_before": round(value_before, 2),
            "value_after": round(value_after, 2),
            "impact": round(impact, 2),
            "impact_percent": round(impact_percent, 2)
        })
    
    portfolio_value_after = sum(h["value_after"] for h in holdings_impact)
    pnl_impact = portfolio_value_after - portfolio_value_before
    pnl_impact_percent = (pnl_impact / portfolio_value_before) * 100
    
    # Estimate VaR impact (simplified)
    var_impact = abs(pnl_impact) * volatility_multiplier * 0.8
    
    return {
        "scenario_id": scenario["id"],
        "scenario_name": scenario["name"],
        "portfolio_value_before": round(portfolio_value_before, 2),
        "portfolio_value_after": round(portfolio_value_after, 2),
        "pnl_impact": round(pnl_impact, 2),
        "pnl_impact_percent": round(pnl_impact_percent, 2),
        "var_impact": round(var_impact, 2),
        "holdings_impact": holdings_impact,
        "timestamp": datetime.now().isoformat()
    }

def generate_risk_limits(portfolio_data: Dict) -> List[Dict[str, Any]]:
    """Generate risk limits based on portfolio"""
    portfolio_value = portfolio_data["total_value"]
    
    limits = [
        {
            "id": "var_limit",
            "type": "var",
            "limit_value": portfolio_value * 0.05,  # 5% of portfolio
            "current_value": portfolio_value * random.uniform(0.03, 0.06),
            "status": "ok"
        },
        {
            "id": "max_drawdown",
            "type": "drawdown",
            "limit_value": portfolio_value * 0.10,  # 10% max drawdown
            "current_value": portfolio_value * random.uniform(0.05, 0.12),
            "status": "warning"
        }
    ]
    
    # Add position-specific limits
    for holding in portfolio_data["holdings"]:
        position_limit = portfolio_value * 0.30  # 30% max position
        current_value = holding["total_value"]
        utilization = (current_value / position_limit) * 100
        
        status = "ok"
        if utilization > 100:
            status = "breach"
        elif utilization > 80:
            status = "warning"
        
        limits.append({
            "id": f"position_{holding['symbol'].lower()}",
            "type": "position_size",
            "symbol": holding["symbol"],
            "limit_value": position_limit,
            "current_value": current_value,
            "utilization_percent": round(utilization, 1),
            "status": status
        })
    
    # Add sector concentration limits
    sectors = {}
    for holding in portfolio_data["holdings"]:
        sector = holding["sector"]
        if sector not in sectors:
            sectors[sector] = 0
        sectors[sector] += holding["total_value"]
    
    for sector, value in sectors.items():
        sector_limit = portfolio_value * 0.60  # 60% max sector exposure
        utilization = (value / sector_limit) * 100
        
        status = "ok"
        if utilization > 100:
            status = "breach"
        elif utilization > 80:
            status = "warning"
        
        limits.append({
            "id": f"sector_{sector.lower().replace(' ', '_')}",
            "type": "sector_exposure",
            "sector": sector,
            "limit_value": sector_limit,
            "current_value": value,
            "utilization_percent": round(utilization, 1),
            "status": status
        })
    
    # Calculate utilization percentages for all limits
    for limit in limits:
        if "utilization_percent" not in limit:
            limit["utilization_percent"] = round((limit["current_value"] / limit["limit_value"]) * 100, 1)
    
    return limits