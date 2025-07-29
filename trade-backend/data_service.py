import pandas as pd
import os
from typing import Dict, List, Optional
from datetime import datetime, date

class HistoricalDataService:
    def __init__(self):
        self.data_path = "project_data/simulation_historical_data"
        self._cache = {}
    
    def get_available_symbols(self) -> List[str]:
        """Get list of available stock symbols"""
        symbols = []
        if os.path.exists(self.data_path):
            for file in os.listdir(self.data_path):
                if file.endswith("_2025_historical.csv"):
                    symbol = file.replace("_2025_historical.csv", "")
                    symbols.append(symbol)
        return sorted(symbols)
    
    def _load_data(self, symbol: str) -> Optional[pd.DataFrame]:
        """Load data for a specific symbol"""
        if symbol in self._cache:
            return self._cache[symbol]
        
        file_path = os.path.join(self.data_path, f"{symbol}_2025_historical.csv")
        if not os.path.exists(file_path):
            return None
        
        try:
            df = pd.read_csv(file_path)
            df['timestamp'] = pd.to_datetime(df['timestamp'])
            self._cache[symbol] = df
            return df
        except Exception as e:
            print(f"Error loading data for {symbol}: {e}")
            return None
    
    def get_historical_data(self, symbol: str, start_date: Optional[str] = None, 
                          end_date: Optional[str] = None, limit: Optional[int] = None) -> Dict:
        """Get historical data for a symbol with optional filtering"""
        df = self._load_data(symbol.upper())
        if df is None:
            return {"error": f"No data found for symbol {symbol}"}
        
        # Apply date filtering
        if start_date:
            start_dt = pd.to_datetime(start_date)
            df = df[df['timestamp'] >= start_dt]
        
        if end_date:
            end_dt = pd.to_datetime(end_date)
            df = df[df['timestamp'] <= end_dt]
        
        # Apply limit
        if limit:
            df = df.tail(limit)
        
        # Convert to records for JSON serialization
        records = df.to_dict('records')
        
        # Convert timestamps and numpy types for JSON serialization
        for record in records:
            record['timestamp'] = record['timestamp'].isoformat()
            # Convert numpy types to native Python types
            if 'open' in record:
                record['open'] = float(record['open'])
            if 'high' in record:
                record['high'] = float(record['high'])
            if 'low' in record:
                record['low'] = float(record['low'])
            if 'close' in record:
                record['close'] = float(record['close'])
            if 'volume' in record:
                record['volume'] = int(record['volume'])
        
        return {
            "symbol": symbol.upper(),
            "count": len(records),
            "data": records
        }
    
    def get_latest_price(self, symbol: str) -> Dict:
        """Get the latest price data for a symbol"""
        df = self._load_data(symbol.upper())
        if df is None:
            return {"error": f"No data found for symbol {symbol}"}
        
        latest = df.iloc[-1]
        return {
            "symbol": symbol.upper(),
            "timestamp": latest['timestamp'].isoformat(),
            "open": float(latest['open']),
            "high": float(latest['high']),
            "low": float(latest['low']),
            "close": float(latest['close']),
            "volume": int(latest['volume'])
        }
    
    def get_price_range(self, symbol: str, days: int = 30) -> Dict:
        """Get price data for the last N days"""
        df = self._load_data(symbol.upper())
        if df is None:
            return {"error": f"No data found for symbol {symbol}"}
        
        recent_data = df.tail(days)
        
        return {
            "symbol": symbol.upper(),
            "days": days,
            "high": float(recent_data['high'].max()),
            "low": float(recent_data['low'].min()),
            "avg_close": float(recent_data['close'].mean()),
            "avg_volume": float(recent_data['volume'].mean()),
            "start_date": recent_data.iloc[0]['timestamp'].isoformat(),
            "end_date": recent_data.iloc[-1]['timestamp'].isoformat()
        }