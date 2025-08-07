from fastapi import FastAPI, HTTPException, Query, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from typing import Optional
from datetime import timedelta
from pydantic import BaseModel
from dotenv import load_dotenv
from data_service import HistoricalDataService
from auth.auth import authenticate_user, create_access_token, get_current_user, get_password_hash, ACCESS_TOKEN_EXPIRE_MINUTES
from auth.models import UserCreate, UserLogin, Token, User
from auth.database import db_manager
from langgraph_service import get_web_service
import random
import math
from datetime import datetime, timedelta
from risk_demo_data import (
    generate_mock_portfolio_data, 
    generate_risk_metrics, 
    generate_risk_breaches,
    generate_stress_test_scenarios,
    calculate_stress_test_impact,
    generate_risk_limits
)

# Load environment variables from .env file
load_dotenv(override=True)

app = FastAPI(title="Trade Backend", version="1.0.0")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize data service
data_service = HistoricalDataService()

# Pydantic models for web search
class WebSearchRequest(BaseModel):
    query: str
    
class WebSearchResponse(BaseModel):
    query: str
    response: str
    search_results_count: int
    timestamp: str
    error: Optional[str] = None

# Pydantic models for stock analysis
class StockAnalysisRequest(BaseModel):
    symbol: str
    include_news: bool = True
    include_events: bool = True
    analysis_type: str = "comprehensive"  # comprehensive, technical, fundamental

class StockAnalysisResponse(BaseModel):
    symbol: str
    analysis: str
    recommendation: str  # buy, sell, hold
    confidence_score: float  # 0-1
    key_insights: list[str]
    risk_factors: list[str]
    price_target: Optional[float] = None
    news_sentiment: str  # positive, negative, neutral
    events_impact: str  # positive, negative, neutral
    timestamp: str
    error: Optional[str] = None

# Pydantic models for trading
class TradeRequest(BaseModel):
    symbol: str
    quantity: int
    order_type: str = "market"  # market or limit
    price: Optional[float] = None

class TradeResponse(BaseModel):
    success: bool
    message: str
    transaction_id: Optional[int] = None
    
class PortfolioHolding(BaseModel):
    symbol: str
    quantity: int
    average_price: float
    current_price: float
    total_value: float
    total_cost: float
    unrealized_gain_loss: float
    unrealized_gain_loss_percent: float

# Risk Management Models
class RiskMetrics(BaseModel):
    var_1d: float
    var_5d: float
    var_10d: float
    current_pnl: float
    daily_pnl: float
    total_exposure: float
    max_drawdown: float
    sharpe_ratio: float
    beta: float
    volatility: float
    last_updated: str

class RiskBreach(BaseModel):
    id: str
    type: str
    severity: str
    symbol: Optional[str] = None
    threshold: float
    actual_value: float
    message: str
    timestamp: str
    resolved: bool
    resolved_at: Optional[str] = None

class StressTestScenario(BaseModel):
    id: str
    name: str
    description: str
    market_shock: float
    volatility_multiplier: float
    correlation_adjustment: float

class StressTestResult(BaseModel):
    scenario_id: str
    scenario_name: str
    portfolio_value_before: float
    portfolio_value_after: float
    pnl_impact: float
    pnl_impact_percent: float
    var_impact: float
    holdings_impact: list
    timestamp: str

@app.get("/health")
async def health_check():
    return {"status": "healthy", "message": "Trade backend is running"}

@app.get("/")
async def root():
    return {"message": "Welcome to Trade Backend API"}

# Authentication endpoints
@app.post("/auth/signup", response_model=Token)
async def signup(user: UserCreate):
    """Create a new user account"""
    # Check if user already exists
    existing_user = db_manager.get_user_by_email(user.email)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Create new user
    hashed_password = get_password_hash(user.password)
    new_user = db_manager.create_user(user.email, user.full_name, hashed_password)
    
    if not new_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Could not create user"
        )
    
    # Create access token
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.email}, expires_delta=access_token_expires
    )
    
    return {"access_token": access_token, "token_type": "bearer"}

@app.post("/auth/login", response_model=Token)
async def login(user: UserLogin):
    """Authenticate user and return access token"""
    authenticated_user = authenticate_user(user.email, user.password)
    if not authenticated_user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": authenticated_user["email"]}, expires_delta=access_token_expires
    )
    
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/auth/me", response_model=User)
async def get_current_user_info(current_user: User = Depends(get_current_user)):
    """Get current user information"""
    return current_user

# Web search endpoints using LangGraph
@app.post("/api/web-search", response_model=WebSearchResponse)
async def web_search(
    request: WebSearchRequest,
    current_user: User = Depends(get_current_user)
):
    """Search the web and get AI-powered responses using LangGraph"""
    try:
        web_service = get_web_service()
        result = await web_service.search_and_respond(request.query)
        return WebSearchResponse(**result)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Configuration error: {str(e)}"
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Web search failed: {str(e)}"
        )

@app.get("/api/web-search")
async def web_search_get(
    q: str = Query(..., description="Search query"),
    current_user: User = Depends(get_current_user)
):
    """Search the web using GET method for convenience"""
    try:
        web_service = get_web_service()
        result = await web_service.search_and_respond(q)
        return result
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Configuration error: {str(e)}"
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Web search failed: {str(e)}"
        )

@app.post("/api/market-research")
async def market_research(
    request: WebSearchRequest,
    current_user: User = Depends(get_current_user)
):
    """Specialized endpoint for market and financial research"""
    try:
        # Enhance the query for financial context
        enhanced_query = f"financial market analysis: {request.query} stock market investment trading"
        
        web_service = get_web_service()
        result = await web_service.search_and_respond(enhanced_query)
        
        # Add market research context to the response
        result["research_type"] = "market_analysis"
        result["original_query"] = request.query
        result["enhanced_query"] = enhanced_query
        
        return result
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Configuration error: {str(e)}"
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Market research failed: {str(e)}"
        )

@app.post("/api/stocks/{symbol}/analyze", response_model=StockAnalysisResponse)
async def analyze_stock(
    symbol: str,
    request: StockAnalysisRequest,
    current_user: User = Depends(get_current_user)
):
    """Analyze a stock using news, events, and market data with LLM insights"""
    try:
        # Validate symbol
        if symbol.upper() != request.symbol.upper():
            raise HTTPException(status_code=400, detail="Symbol mismatch")
        
        symbol = symbol.upper()
        
        # Get current stock data
        stock_data = data_service.get_latest_price(symbol)
        if "error" in stock_data:
            raise HTTPException(status_code=404, detail=f"Stock {symbol} not found")
        
        # Get historical data for trend analysis
        historical_data = data_service.get_historical_data(symbol, limit=30)
        
        # Get news data if requested
        news_data = []
        if request.include_news:
            news_response = await get_news(current_user, symbol)
            news_data = news_response.get("news", [])
        
        # Get events data if requested
        events_data = []
        if request.include_events:
            events_response = await get_events(current_user, symbol)
            events_data = events_response.get("events", [])
        
        # Prepare comprehensive analysis query
        analysis_query = f"""
        Analyze {symbol} stock for investment decision. Provide comprehensive analysis including:
        
        CURRENT DATA:
        - Current Price: ${stock_data['close']:.2f}
        - Volume: {stock_data.get('volume', 'N/A')}
        - Recent Price Trend: {_analyze_price_trend(historical_data)}
        
        NEWS ANALYSIS:
        {_format_news_for_analysis(news_data)}
        
        UPCOMING EVENTS:
        {_format_events_for_analysis(events_data)}
        
        Please provide:
        1. Overall investment recommendation (BUY/SELL/HOLD)
        2. Confidence score (0-100%)
        3. Key insights (3-5 bullet points)
        4. Risk factors (2-4 bullet points)
        5. Price target estimate
        6. News sentiment impact
        7. Events impact assessment
        
        Focus on actionable insights for trading decisions.
        """
        
        # Get LLM analysis
        web_service = get_web_service()
        llm_result = await web_service.search_and_respond(analysis_query)
        
        # Parse LLM response to extract structured data
        parsed_analysis = _parse_llm_analysis(llm_result["response"], symbol, stock_data["close"])
        
        return StockAnalysisResponse(
            symbol=symbol,
            analysis=parsed_analysis["analysis"],
            recommendation=parsed_analysis["recommendation"],
            confidence_score=parsed_analysis["confidence_score"],
            key_insights=parsed_analysis["key_insights"],
            risk_factors=parsed_analysis["risk_factors"],
            price_target=parsed_analysis["price_target"],
            news_sentiment=parsed_analysis["news_sentiment"],
            events_impact=parsed_analysis["events_impact"],
            timestamp=datetime.now().isoformat(),
            error=None
        )
        
    except HTTPException:
        raise
    except Exception as e:
        return StockAnalysisResponse(
            symbol=symbol,
            analysis=f"Analysis failed: {str(e)}",
            recommendation="hold",
            confidence_score=0.0,
            key_insights=["Analysis unavailable due to technical error"],
            risk_factors=["Unable to assess risks"],
            price_target=None,
            news_sentiment="neutral",
            events_impact="neutral",
            timestamp=datetime.now().isoformat(),
            error=str(e)
        )

@app.get("/api/symbols")
async def get_symbols(current_user: User = Depends(get_current_user)):
    """Get list of available stock symbols"""
    symbols = data_service.get_available_symbols()
    return {"symbols": symbols, "count": len(symbols)}

@app.get("/api/stocks/{symbol}/historical")
async def get_historical_data(
    symbol: str,
    current_user: User = Depends(get_current_user),
    start_date: Optional[str] = Query(None, description="Start date (YYYY-MM-DD)"),
    end_date: Optional[str] = Query(None, description="End date (YYYY-MM-DD)"),
    limit: Optional[int] = Query(None, description="Limit number of records")
):
    """Get historical data for a specific stock symbol"""
    result = data_service.get_historical_data(symbol, start_date, end_date, limit)
    if "error" in result:
        raise HTTPException(status_code=404, detail=result["error"])
    return result

@app.get("/api/stocks/{symbol}/latest")
async def get_latest_price(symbol: str, current_user: User = Depends(get_current_user)):
    """Get the latest price data for a stock symbol"""
    result = data_service.get_latest_price(symbol)
    if "error" in result:
        raise HTTPException(status_code=404, detail=result["error"])
    return result

@app.get("/api/stocks/{symbol}/range")
async def get_price_range(
    symbol: str,
    current_user: User = Depends(get_current_user),
    days: int = Query(30, description="Number of days to analyze")
):
    """Get price range statistics for the last N days"""
    result = data_service.get_price_range(symbol, days)
    if "error" in result:
        raise HTTPException(status_code=404, detail=result["error"])
    return result

@app.get("/api/stocks/batch/latest")
async def get_batch_latest_prices(
    symbols: str = Query(..., description="Comma-separated list of symbols"),
    current_user: User = Depends(get_current_user)
):
    """Get latest prices for multiple symbols"""
    symbol_list = [s.strip().upper() for s in symbols.split(",")]
    results = {}
    
    for symbol in symbol_list:
        result = data_service.get_latest_price(symbol)
        if "error" not in result:
            results[symbol] = result
        else:
            results[symbol] = {"error": result["error"]}
    
    return {"results": results, "requested_symbols": symbol_list}

@app.get("/api/market/overview")
async def get_market_overview(current_user: User = Depends(get_current_user)):
    """Get overview of all available stocks with latest prices"""
    symbols = data_service.get_available_symbols()
    overview = []
    
    for symbol in symbols:
        latest = data_service.get_latest_price(symbol)
        if "error" not in latest:
            range_data = data_service.get_price_range(symbol, 30)
            overview.append({
                "symbol": symbol,
                "current_price": latest["close"],
                "volume": latest["volume"],
                "last_updated": latest["timestamp"],
                "30_day_high": range_data.get("high"),
                "30_day_low": range_data.get("low"),
                "30_day_avg": range_data.get("avg_close")
            })
    
    return {"market_data": overview, "total_symbols": len(overview)}

@app.get("/api/news")
async def get_news(
    current_user: User = Depends(get_current_user),
    symbol: Optional[str] = Query(None, description="Filter news by symbol")
):
    """Get market news, optionally filtered by symbol"""
    # Mock news data - in a real app, this would come from a news API
    news_data = [
        {
            "id": "1",
            "title": "Apple Reports Strong Q4 Earnings Beat Expectations",
            "summary": "Apple Inc. reported quarterly earnings that exceeded Wall Street expectations, driven by strong iPhone sales and services revenue growth.",
            "url": "https://example.com/news/1",
            "published_at": "2025-07-30T10:00:00Z",
            "source": "MarketWatch",
            "sentiment": "positive",
            "symbols": ["AAPL"]
        },
        {
            "id": "2",
            "title": "Tech Stocks Rally on AI Optimism",
            "summary": "Technology stocks surged as investors remain optimistic about artificial intelligence developments and their potential impact on earnings.",
            "url": "https://example.com/news/2",
            "published_at": "2025-07-30T09:30:00Z",
            "source": "Reuters",
            "sentiment": "positive",
            "symbols": ["AAPL", "MSFT", "GOOG"]
        },
        {
            "id": "3",
            "title": "Microsoft Azure Growth Slows in Latest Quarter",
            "summary": "Microsoft's cloud computing division showed signs of slowing growth, raising concerns about increased competition in the cloud market.",
            "url": "https://example.com/news/3",
            "published_at": "2025-07-30T08:15:00Z",
            "source": "Bloomberg",
            "sentiment": "negative",
            "symbols": ["MSFT"]
        },
        {
            "id": "4",
            "title": "Tesla Announces New Gigafactory in Texas",
            "summary": "Tesla revealed plans for a new manufacturing facility in Texas, expected to increase production capacity by 40% over the next two years.",
            "url": "https://example.com/news/4",
            "published_at": "2025-07-30T07:45:00Z",
            "source": "CNBC",
            "sentiment": "positive",
            "symbols": ["TSLA"]
        }
    ]
    
    # Filter by symbol if provided
    if symbol:
        filtered_news = [news for news in news_data if symbol.upper() in news["symbols"]]
        return {"news": filtered_news, "symbol": symbol.upper(), "count": len(filtered_news)}
    
    return {"news": news_data, "count": len(news_data)}

@app.get("/api/events")
async def get_events(
    current_user: User = Depends(get_current_user),
    symbol: Optional[str] = Query(None, description="Filter events by symbol")
):
    """Get upcoming market events, optionally filtered by symbol"""
    # Mock events data - in a real app, this would come from a financial calendar API
    events_data = [
        {
            "id": "1",
            "symbol": "AAPL",
            "type": "earnings",
            "title": "Q4 2025 Earnings Report",
            "date": "2025-08-15T16:30:00Z",
            "description": "Apple Inc. quarterly earnings announcement"
        },
        {
            "id": "2",
            "symbol": "MSFT",
            "type": "earnings",
            "title": "Q4 2025 Earnings Report",
            "date": "2025-08-20T16:30:00Z",
            "description": "Microsoft Corporation quarterly earnings announcement"
        },
        {
            "id": "3",
            "symbol": "AAPL",
            "type": "dividend",
            "title": "Dividend Payment",
            "date": "2025-08-10T00:00:00Z",
            "description": "Quarterly dividend payment to shareholders"
        },
        {
            "id": "4",
            "symbol": "TSLA",
            "type": "other",
            "title": "Investor Day 2025",
            "date": "2025-09-01T18:00:00Z",
            "description": "Annual investor presentation and product updates"
        }
    ]
    
    # Filter by symbol if provided
    if symbol:
        filtered_events = [event for event in events_data if event["symbol"] == symbol.upper()]
        return {"events": filtered_events, "symbol": symbol.upper(), "count": len(filtered_events)}
    
    return {"events": events_data, "count": len(events_data)}


@app.post("/api/trade/buy", response_model=TradeResponse)
async def buy_stock(
    trade_request: TradeRequest,
    current_user: User = Depends(get_current_user)
):
    """Buy stocks"""
    try:
        # Get current price
        price_data = data_service.get_latest_price(trade_request.symbol)
        if "error" in price_data:
            raise HTTPException(status_code=404, detail=f"Symbol {trade_request.symbol} not found")
        
        # Use market price or limit price
        execution_price = price_data["close"] if trade_request.order_type == "market" else trade_request.price
        if execution_price is None:
            raise HTTPException(status_code=400, detail="Price required for limit orders")
        
        # Create transaction
        transaction = db_manager.create_transaction(
            user_id=current_user.id,
            symbol=trade_request.symbol.upper(),
            transaction_type="buy",
            quantity=trade_request.quantity,
            price=execution_price
        )
        
        if not transaction:
            raise HTTPException(status_code=500, detail="Failed to create transaction")
        
        # Update portfolio
        success = db_manager.update_portfolio_holding(
            user_id=current_user.id,
            symbol=trade_request.symbol.upper(),
            quantity_change=trade_request.quantity,
            price=execution_price,
            transaction_type="buy"
        )
        
        if not success:
            raise HTTPException(status_code=500, detail="Failed to update portfolio")
        
        return TradeResponse(
            success=True,
            message=f"Successfully bought {trade_request.quantity} shares of {trade_request.symbol.upper()} at ${execution_price:.2f}",
            transaction_id=transaction["id"]
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Trade execution failed: {str(e)}")


@app.post("/api/trade/sell", response_model=TradeResponse)
async def sell_stock(
    trade_request: TradeRequest,
    current_user: User = Depends(get_current_user)
):
    """Sell stocks"""
    try:
        # Check if user has enough shares
        portfolio = db_manager.get_user_portfolio(current_user.id)
        holding = next((h for h in portfolio if h["symbol"] == trade_request.symbol.upper()), None)
        
        if not holding or holding["quantity"] < trade_request.quantity:
            raise HTTPException(
                status_code=400, 
                detail=f"Insufficient shares. You have {holding['quantity'] if holding else 0} shares of {trade_request.symbol.upper()}"
            )
        
        # Get current price
        price_data = data_service.get_latest_price(trade_request.symbol)
        if "error" in price_data:
            raise HTTPException(status_code=404, detail=f"Symbol {trade_request.symbol} not found")
        
        # Use market price or limit price
        execution_price = price_data["close"] if trade_request.order_type == "market" else trade_request.price
        if execution_price is None:
            raise HTTPException(status_code=400, detail="Price required for limit orders")
        
        # Create transaction
        transaction = db_manager.create_transaction(
            user_id=current_user.id,
            symbol=trade_request.symbol.upper(),
            transaction_type="sell",
            quantity=trade_request.quantity,
            price=execution_price
        )
        
        if not transaction:
            raise HTTPException(status_code=500, detail="Failed to create transaction")
        
        # Update portfolio
        success = db_manager.update_portfolio_holding(
            user_id=current_user.id,
            symbol=trade_request.symbol.upper(),
            quantity_change=trade_request.quantity,
            price=execution_price,
            transaction_type="sell"
        )
        
        if not success:
            raise HTTPException(status_code=500, detail="Failed to update portfolio")
        
        return TradeResponse(
            success=True,
            message=f"Successfully sold {trade_request.quantity} shares of {trade_request.symbol.upper()} at ${execution_price:.2f}",
            transaction_id=transaction["id"]
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Trade execution failed: {str(e)}")


@app.get("/api/portfolio")
async def get_portfolio(current_user: User = Depends(get_current_user)):
    """Get user's portfolio with current market values"""
    try:
        holdings = db_manager.get_user_portfolio(current_user.id)
        portfolio_data = []
        total_value = 0
        total_cost = 0
        
        for holding in holdings:
            # Get current price
            price_data = data_service.get_latest_price(holding["symbol"])
            if "error" not in price_data:
                current_price = price_data["close"]
                total_value_holding = holding["quantity"] * current_price
                total_cost_holding = holding["quantity"] * holding["average_price"]
                unrealized_gain_loss = total_value_holding - total_cost_holding
                unrealized_gain_loss_percent = (unrealized_gain_loss / total_cost_holding) * 100 if total_cost_holding > 0 else 0
                
                portfolio_data.append({
                    "symbol": holding["symbol"],
                    "quantity": holding["quantity"],
                    "average_price": holding["average_price"],
                    "current_price": current_price,
                    "total_value": total_value_holding,
                    "total_cost": total_cost_holding,
                    "unrealized_gain_loss": unrealized_gain_loss,
                    "unrealized_gain_loss_percent": unrealized_gain_loss_percent,
                    "last_updated": price_data["timestamp"]
                })
                
                total_value += total_value_holding
                total_cost += total_cost_holding
        
        total_unrealized_gain_loss = total_value - total_cost
        total_unrealized_gain_loss_percent = (total_unrealized_gain_loss / total_cost) * 100 if total_cost > 0 else 0
        
        return {
            "holdings": portfolio_data,
            "summary": {
                "total_value": total_value,
                "total_cost": total_cost,
                "total_unrealized_gain_loss": total_unrealized_gain_loss,
                "total_unrealized_gain_loss_percent": total_unrealized_gain_loss_percent,
                "holdings_count": len(portfolio_data)
            }
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch portfolio: {str(e)}")


@app.get("/api/transactions")
async def get_transactions(
    current_user: User = Depends(get_current_user),
    limit: int = Query(50, description="Number of transactions to return")
):
    """Get user's transaction history"""
    try:
        transactions = db_manager.get_user_transactions(current_user.id, limit)
        return {
            "transactions": transactions,
            "count": len(transactions)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch transactions: {str(e)}")


# Risk Management Endpoints

@app.get("/api/risk/metrics")
async def get_risk_metrics(current_user: User = Depends(get_current_user)):
    """Get current risk metrics for the user's portfolio"""
    try:
        # Get portfolio value
        portfolio_response = await get_portfolio(current_user)
        portfolio_value = portfolio_response["summary"]["total_value"]
        
        if portfolio_value == 0:
            portfolio_value = 100000  # Default for demo purposes
        
        metrics = generate_risk_metrics(portfolio_value)
        return {"metrics": metrics}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to calculate risk metrics: {str(e)}")

@app.get("/api/risk/breaches")
async def get_risk_breaches(current_user: User = Depends(get_current_user)):
    """Get risk breaches and violations"""
    try:
        breaches = generate_risk_breaches()
        return {"breaches": breaches, "count": len(breaches)}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch risk breaches: {str(e)}")

@app.get("/api/risk/stress-test/scenarios")
async def get_stress_test_scenarios(current_user: User = Depends(get_current_user)):
    """Get available stress test scenarios"""
    scenarios = generate_stress_test_scenarios()
    return {"scenarios": scenarios, "count": len(scenarios)}

@app.post("/api/risk/stress-test/run/{scenario_id}")
async def run_stress_test(
    scenario_id: str,
    current_user: User = Depends(get_current_user)
):
    """Run stress test for a specific scenario"""
    try:
        # Get scenarios
        scenarios = generate_stress_test_scenarios()
        scenario = next((s for s in scenarios if s["id"] == scenario_id), None)
        
        if not scenario:
            raise HTTPException(status_code=404, detail="Scenario not found")
        
        # Get current portfolio or use mock data
        try:
            portfolio_response = await get_portfolio(current_user)
            portfolio_data = {
                "holdings": portfolio_response["holdings"],
                "total_value": portfolio_response["summary"]["total_value"]
            }
        except:
            # Use mock portfolio data if no real portfolio exists
            portfolio_data = generate_mock_portfolio_data()
        
        # Calculate stress test impact
        result = calculate_stress_test_impact(portfolio_data, scenario)
        return {"result": result}
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Stress test failed: {str(e)}")

@app.get("/api/risk/limits")
async def get_risk_limits(current_user: User = Depends(get_current_user)):
    """Get risk limits and current utilization"""
    try:
        # Get current portfolio or use mock data
        try:
            portfolio_response = await get_portfolio(current_user)
            portfolio_data = {
                "holdings": portfolio_response["holdings"],
                "total_value": portfolio_response["summary"]["total_value"]
            }
        except:
            # Use mock portfolio data if no real portfolio exists
            portfolio_data = generate_mock_portfolio_data()
        
        limits = generate_risk_limits(portfolio_data)
        return {"limits": limits, "count": len(limits)}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch risk limits: {str(e)}")


# Helper functions for stock analysis
def _analyze_price_trend(historical_data):
    """Analyze recent price trend from historical data"""
    if not historical_data or "data" not in historical_data:
        return "No trend data available"
    
    data = historical_data["data"]
    if len(data) < 2:
        return "Insufficient data for trend analysis"
    
    # Get recent prices (last 5 days)
    recent_prices = [float(d["close"]) for d in data[-5:]]
    
    if len(recent_prices) < 2:
        return "Insufficient recent data"
    
    # Calculate trend
    start_price = recent_prices[0]
    end_price = recent_prices[-1]
    change_percent = ((end_price - start_price) / start_price) * 100
    
    if change_percent > 2:
        return f"Strong upward trend (+{change_percent:.1f}%)"
    elif change_percent > 0.5:
        return f"Moderate upward trend (+{change_percent:.1f}%)"
    elif change_percent < -2:
        return f"Strong downward trend ({change_percent:.1f}%)"
    elif change_percent < -0.5:
        return f"Moderate downward trend ({change_percent:.1f}%)"
    else:
        return f"Sideways movement ({change_percent:.1f}%)"

def _format_news_for_analysis(news_data):
    """Format news data for LLM analysis"""
    if not news_data:
        return "No recent news available"
    
    formatted_news = []
    for news in news_data[:5]:  # Limit to 5 most recent
        sentiment_indicator = {
            "positive": "📈 POSITIVE",
            "negative": "📉 NEGATIVE",
            "neutral": "➡️ NEUTRAL"
        }.get(news.get("sentiment", "neutral"), "➡️ NEUTRAL")
        
        formatted_news.append(f"""
        {sentiment_indicator}: {news['title']}
        Summary: {news['summary']}
        Source: {news['source']}
        """)
    
    return "\n".join(formatted_news)

def _format_events_for_analysis(events_data):
    """Format events data for LLM analysis"""
    if not events_data:
        return "No upcoming events"
    
    formatted_events = []
    for event in events_data[:3]:  # Limit to 3 most relevant
        event_icon = {
            "earnings": "📊",
            "dividend": "💰",
            "split": "✂️"
        }.get(event.get("type", "other"), "📅")
        
        formatted_events.append(f"""
        {event_icon} {event['type'].upper()}: {event['title']}
        Date: {event['date']}
        Description: {event.get('description', 'No description')}
        """)
    
    return "\n".join(formatted_events)

def _parse_llm_analysis(llm_response, symbol, current_price):
    """Parse LLM response to extract structured analysis data"""
    import re
    
    # Default values
    analysis = {
        "analysis": llm_response,
        "recommendation": "hold",
        "confidence_score": 0.5,
        "key_insights": [],
        "risk_factors": [],
        "price_target": None,
        "news_sentiment": "neutral",
        "events_impact": "neutral"
    }
    
    try:
        # Extract recommendation
        if re.search(r'\b(BUY|buy)\b', llm_response, re.IGNORECASE):
            analysis["recommendation"] = "buy"
        elif re.search(r'\b(SELL|sell)\b', llm_response, re.IGNORECASE):
            analysis["recommendation"] = "sell"
        else:
            analysis["recommendation"] = "hold"
        
        # Extract confidence score
        confidence_match = re.search(r'confidence[:\s]*(\d+)%?', llm_response, re.IGNORECASE)
        if confidence_match:
            confidence = float(confidence_match.group(1))
            analysis["confidence_score"] = min(confidence / 100, 1.0)
        
        # Extract price target
        price_patterns = [
            r'price target[:\s]*\$?(\d+\.?\d*)',
            r'target price[:\s]*\$?(\d+\.?\d*)',
            r'fair value[:\s]*\$?(\d+\.?\d*)'
        ]
        for pattern in price_patterns:
            price_match = re.search(pattern, llm_response, re.IGNORECASE)
            if price_match:
                analysis["price_target"] = float(price_match.group(1))
                break
        
        # Extract key insights (look for bullet points or numbered lists)
        insights_section = re.search(r'(key insights?|insights?)[:\s]*(.*?)(?=risk factors?|sentiment|$)', 
                                   llm_response, re.IGNORECASE | re.DOTALL)
        if insights_section:
            insights_text = insights_section.group(2)
            insights = re.findall(r'[•\-\*]\s*(.+?)(?=\n|$)', insights_text)
            if not insights:
                insights = re.findall(r'\d+\.\s*(.+?)(?=\n|$)', insights_text)
            analysis["key_insights"] = [insight.strip() for insight in insights[:5]]
        
        # Extract risk factors
        risks_section = re.search(r'(risk factors?|risks?)[:\s]*(.*?)(?=price target|sentiment|$)', 
                                llm_response, re.IGNORECASE | re.DOTALL)
        if risks_section:
            risks_text = risks_section.group(2)
            risks = re.findall(r'[•\-\*]\s*(.+?)(?=\n|$)', risks_text)
            if not risks:
                risks = re.findall(r'\d+\.\s*(.+?)(?=\n|$)', risks_text)
            analysis["risk_factors"] = [risk.strip() for risk in risks[:4]]
        
        # Extract sentiment
        if re.search(r'(positive|bullish|optimistic)', llm_response, re.IGNORECASE):
            analysis["news_sentiment"] = "positive"
        elif re.search(r'(negative|bearish|pessimistic)', llm_response, re.IGNORECASE):
            analysis["news_sentiment"] = "negative"
        
        # Extract events impact
        if re.search(r'events?.*(positive|favorable|bullish)', llm_response, re.IGNORECASE):
            analysis["events_impact"] = "positive"
        elif re.search(r'events?.*(negative|unfavorable|bearish)', llm_response, re.IGNORECASE):
            analysis["events_impact"] = "negative"
        
        # Fallback for empty lists
        if not analysis["key_insights"]:
            analysis["key_insights"] = ["Analysis completed - see full report above"]
        if not analysis["risk_factors"]:
            analysis["risk_factors"] = ["Standard market risks apply"]
            
    except Exception as e:
        print(f"Error parsing LLM analysis: {e}")
    
    return analysis


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)