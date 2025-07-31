# Trading Dashboard

A comprehensive trading dashboard that matches the provided design with real-time market data integration.

## Features

### 🎯 Core Components

1. **Positions & Watchlist Panel (Left)**
   - Toggle between Positions and Watchlist views
   - Real-time stock prices and daily changes
   - Click to select symbols for detailed analysis
   - Color-coded gains/losses

2. **Interactive Chart (Center)**
   - Candlestick and line chart views
   - Multiple timeframes (1D, 1W, 1M, 3M, 6M, 1Y)
   - Real-time price data visualization
   - Volume indicators and drawing tools

3. **Trade Buttons (Top Right)**
   - Quick Buy/Sell buttons
   - Modal with order types (Market/Limit)
   - Order quantity and price inputs
   - Order summary and confirmation

4. **News Feed (Right Panel)**
   - Real-time market news
   - Symbol-specific and global news
   - Sentiment indicators (positive/negative/neutral)
   - Source attribution and timestamps

5. **Events Panel (Right Panel)**
   - Upcoming earnings reports
   - Dividend payments
   - Stock splits and other corporate actions
   - Calendar integration

### 🔧 Technical Implementation

#### Frontend (Next.js + TypeScript)
- **Components**: Modular React components for each panel
- **State Management**: Zustand for global state
- **Data Fetching**: TanStack Query for API calls with caching
- **Styling**: Tailwind CSS matching existing theme
- **Charts**: Custom canvas-based charting solution

#### Backend Integration
- **Market Data**: `/api/market/overview` for watchlist data
- **Historical Data**: `/api/stocks/{symbol}/historical` for charts
- **News**: `/api/news` with optional symbol filtering
- **Events**: `/api/events` for upcoming corporate events

#### New API Endpoints Added
```python
GET /api/news?symbol={SYMBOL}          # Market news
GET /api/events?symbol={SYMBOL}        # Corporate events
```

### 🚀 Usage

1. **Navigation**: Click "Trading" in the sidebar to access the dashboard
2. **Symbol Selection**: Click any stock in the watchlist to view its chart
3. **Trading**: Use Buy/Sell buttons to place orders
4. **Chart Interaction**: Switch between candlestick/line views and timeframes
5. **News & Events**: Stay updated with relevant market information

### 📱 Responsive Design

The dashboard is optimized for desktop trading with:
- Fixed layout matching professional trading platforms
- Efficient use of screen real estate
- Quick access to all essential trading functions
- Real-time data updates without page refresh

### 🔄 Real-time Updates

- **Market Data**: Updates every 30 seconds
- **News**: Updates every minute
- **Events**: Updates every 5 minutes
- **Charts**: Real-time price updates

### 🎨 Design Consistency

The dashboard maintains the existing application theme:
- Consistent color scheme and typography
- Matching button styles and interactions
- Seamless integration with existing navigation
- Professional trading platform aesthetics

## Getting Started

1. Start the backend server: `python trade-backend/main.py`
2. Start the frontend: `npm run dev` in `trade-ui/`
3. Navigate to `http://localhost:3000/trading`

The dashboard will automatically load market data and begin real-time updates.