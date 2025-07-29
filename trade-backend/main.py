from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from typing import Optional
from data_service import HistoricalDataService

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

@app.get("/health")
async def health_check():
    return {"status": "healthy", "message": "Trade backend is running"}

@app.get("/")
async def root():
    return {"message": "Welcome to Trade Backend API"}

@app.get("/api/symbols")
async def get_symbols():
    """Get list of available stock symbols"""
    symbols = data_service.get_available_symbols()
    return {"symbols": symbols, "count": len(symbols)}

@app.get("/api/stocks/{symbol}/historical")
async def get_historical_data(
    symbol: str,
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
async def get_latest_price(symbol: str):
    """Get the latest price data for a stock symbol"""
    result = data_service.get_latest_price(symbol)
    if "error" in result:
        raise HTTPException(status_code=404, detail=result["error"])
    return result

@app.get("/api/stocks/{symbol}/range")
async def get_price_range(
    symbol: str,
    days: int = Query(30, description="Number of days to analyze")
):
    """Get price range statistics for the last N days"""
    result = data_service.get_price_range(symbol, days)
    if "error" in result:
        raise HTTPException(status_code=404, detail=result["error"])
    return result

@app.get("/api/stocks/batch/latest")
async def get_batch_latest_prices(symbols: str = Query(..., description="Comma-separated list of symbols")):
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
async def get_market_overview():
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

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)