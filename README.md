# MiraiX Trading Platform

A comprehensive trading platform with authentication and real-time market data integration.

## Features

### 🔐 Authentication System

- **User Registration**: Create new accounts with email and password
- **Secure Login**: JWT-based authentication with token management
- **Protected Routes**: All trading features require authentication
- **Session Management**: Automatic token refresh and logout functionality
- **User Profile**: Display user information in the sidebar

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
- **Authentication**: JWT-based user authentication with SQLite database
- **Market Data**: `/api/market/overview` for watchlist data (protected)
- **Historical Data**: `/api/stocks/{symbol}/historical` for charts (protected)
- **News**: `/api/news` with optional symbol filtering (protected)
- **Events**: `/api/events` for upcoming corporate events (protected)

#### API Endpoints
```python
# Authentication
POST /auth/signup                      # Create new user account
POST /auth/login                       # User login
GET  /auth/me                          # Get current user info

# Market Data (All require authentication)
GET /api/market/overview               # Market overview
GET /api/stocks/{symbol}/historical    # Historical data
GET /api/news?symbol={SYMBOL}          # Market news
GET /api/events?symbol={SYMBOL}        # Corporate events
```

### 🚀 Usage

1. **Authentication**: Create an account or login to access the platform
2. **Navigation**: Click "Trading" in the sidebar to access the dashboard
3. **Symbol Selection**: Click any stock in the watchlist to view its chart
4. **Trading**: Use Buy/Sell buttons to place orders
5. **Chart Interaction**: Switch between candlestick/line views and timeframes
6. **News & Events**: Stay updated with relevant market information
7. **Logout**: Use the logout button in the sidebar to end your session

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

### Quick Start
Run the startup script to launch both servers:
```bash
./start-trading-platform.sh
```

### Manual Setup

#### Backend Setup
```bash
cd trade-backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python main.py
```

#### Frontend Setup
```bash
cd trade-ui
npm install
npm run dev
```

### Access the Platform

1. Navigate to `http://localhost:3000`
2. Create a new account or login with existing credentials
3. Access the trading dashboard and other features

**Note**: Authentication is required to access all trading features. The platform will redirect unauthenticated users to the login page.

### Database

The application uses SQLite for user data storage. The database file (`trade_platform.db`) will be created automatically in the backend directory on first run.