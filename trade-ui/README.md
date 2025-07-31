# MiraiX Trading Platform

A modern, professional web-based trading platform built with Next.js, featuring real-time market data, portfolio management, and AI-powered insights.

## Features

### 🎯 Core Features
- **Live Market Ticker**: Real-time stock prices with market hours awareness
- **Portfolio Management**: Track holdings, performance, and allocation
- **Market Dashboard**: Overview of major indices and market trends
- **AI Chatbot**: LLM-powered assistant for trading insights
- **News Feed**: Latest financial news and market updates

### 🎨 Design
- **Dark Mode**: Professional dark theme throughout
- **Responsive**: Optimized for desktop and mobile
- **Modern UI**: Clean, minimalistic design with Tailwind CSS
- **Interactive Charts**: Powered by Recharts for data visualization

### ⚡ Performance
- **Next.js App Router**: Latest Next.js features for optimal performance
- **React Query**: Efficient data fetching and caching
- **Zustand**: Lightweight state management
- **TypeScript**: Full type safety

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── layout.tsx         # Root layout with providers
│   ├── page.tsx           # Dashboard page
│   └── portfolio/         # Portfolio page
├── components/            # Reusable UI components
│   ├── ticker.tsx         # Live market ticker
│   ├── sidebar.tsx        # Navigation sidebar
│   ├── chat-bot.tsx       # AI assistant
│   └── ...               # Dashboard components
├── lib/                   # Utilities and configuration
│   ├── store.ts          # Zustand state management
│   ├── utils.ts          # Helper functions
│   └── market-hours.ts   # Market timing logic
└── types/                # TypeScript definitions
```

## API Integration

The platform is designed to integrate with various financial APIs:

### Stock Data
- **Alpha Vantage**: Real-time and historical stock data
- **IEX Cloud**: Market data and company information
- **Finnhub**: Stock prices, news, and fundamentals

### News
- **NewsAPI**: Financial news headlines
- **Finnhub**: Market-specific news
- **Alpha Vantage**: News sentiment analysis

### AI Assistant
- **OpenAI API**: GPT-powered trading insights
- **Anthropic Claude**: Alternative LLM option
- **Custom prompts**: Tailored for financial analysis

## Configuration

### Environment Variables
Create a `.env.local` file:

```env
# API Keys
NEXT_PUBLIC_ALPHA_VANTAGE_API_KEY=your_key_here
NEXT_PUBLIC_IEX_CLOUD_API_KEY=your_key_here
NEXT_PUBLIC_NEWS_API_KEY=your_key_here
OPENAI_API_KEY=your_key_here

# API URLs
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

### Market Hours
The ticker automatically detects US market hours (9:30 AM - 4:00 PM EST) and shows "Market Closed" outside these hours.

## Development

### Adding New Components
1. Create component in `src/components/`
2. Export from component file
3. Import and use in pages

### State Management
Use Zustand store (`src/lib/store.ts`) for global state:
- Market data (stocks, portfolio)
- UI state (chat open/closed)
- User interactions

### Styling
- Tailwind CSS for styling
- CSS variables for theming
- Dark mode by default
- Responsive design patterns

## Deployment

### Vercel (Recommended)
1. Push to GitHub
2. Connect to Vercel
3. Deploy automatically

### Docker
```bash
# Build image
docker build -t miraix-trading .

# Run container
docker run -p 3000:3000 miraix-trading
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details.

## Support

For questions or support, please open an issue on GitHub.