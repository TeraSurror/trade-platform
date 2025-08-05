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

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)