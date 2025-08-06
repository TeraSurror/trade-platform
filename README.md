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

6. **Risk Management System**
   - **Live Risk Dashboard**: Real-time VaR, P&L, and exposure metrics
   - **Audit Logging**: Timestamped risk-related actions for compliance
   - **Stress Testing**: Portfolio analysis under various market scenarios
   - **Risk Limits**: Automated monitoring and breach detection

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

# Trading
POST /api/trade/buy                    # Execute buy order
POST /api/trade/sell                   # Execute sell order
GET  /api/portfolio                    # Get user portfolio
GET  /api/transactions                 # Get transaction history

# Risk Management
GET  /api/risk/metrics                 # Real-time risk metrics (VaR, P&L, etc.)
GET  /api/risk/breaches                # Risk breaches and violations
GET  /api/risk/limits                  # Risk limits and utilization
GET  /api/risk/stress-test/scenarios   # Available stress test scenarios
POST /api/risk/stress-test/run/{id}    # Execute stress test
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

### 🛡️ Risk Management Features

#### Live Risk Dashboard
- **Real-time VaR Calculation**: 1-day, 5-day, and 10-day Value at Risk metrics
- **P&L Monitoring**: Current and daily profit/loss tracking
- **Exposure Metrics**: Total portfolio exposure and concentration analysis
- **Risk Ratios**: Sharpe ratio, Beta, and volatility measurements
- **Breach Alerts**: Real-time notifications for risk limit violations
- **Risk Limits**: Automated monitoring of position sizes, VaR limits, and sector concentration

#### Audit Logging
- **Compliance Tracking**: All risk-related actions timestamped and stored
- **Breach History**: Complete audit trail of risk violations and resolutions
- **User Actions**: Track manual overrides and limit adjustments
- **Export Functionality**: CSV export for regulatory reporting
- **Advanced Filtering**: Search by severity, event type, symbol, or user
- **Detailed Metadata**: Additional context for each audit entry

#### Stress Testing
- **Pre-defined Scenarios**: Market crash, sector selloffs, interest rate shocks
- **Custom Scenarios**: Configurable market shocks and volatility adjustments
- **Portfolio Impact Analysis**: Detailed breakdown by holding and overall portfolio
- **Historical Results**: Track stress test performance over time
- **Risk Analytics**: Scenario comparison and vulnerability analysis
- **VaR Impact**: Stress test effects on Value at Risk calculations

#### Risk Metrics & Calculations
- **Value at Risk (VaR)**: Historical simulation method with 95% confidence
- **Maximum Drawdown**: Peak-to-trough portfolio decline tracking
- **Concentration Risk**: Position and sector exposure monitoring
- **Correlation Analysis**: Portfolio diversification assessment
- **Volatility Tracking**: Real-time and historical volatility measurements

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