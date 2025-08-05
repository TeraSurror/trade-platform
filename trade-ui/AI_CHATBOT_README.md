# AI Chatbot Integration

The trading platform now includes an AI-powered chatbot that uses LangGraph and Google's Gemini AI to provide real-time web search capabilities and intelligent responses.

## Features

### 🤖 AI-Powered Responses
- Uses Google's Gemini 1.5 Flash model for intelligent responses
- Context-aware conversations with memory
- Natural language understanding for trading and financial queries

### 🔍 Real-Time Web Search
- Searches the web for current information
- Processes and analyzes search results using AI
- Provides source attribution and result counts

### 📈 Market Research Mode
- Specialized mode for financial and market queries
- Enhanced with trading-specific context
- Auto-detects financial keywords and switches modes

### 🌐 General Search Mode
- Handles any topic or question
- Broad knowledge base with web search backing
- Intelligent response generation

## How to Use

### 1. Access the Chatbot
- **Standalone**: Visit `/assistant` page for full-screen experience
- **Sidebar**: Available on other pages as a collapsible sidebar

### 2. Search Modes
- **Auto-Detection**: The system automatically detects if your query is financial
- **Manual Toggle**: Click the mode button in the header to switch between:
  - 🌐 General Search Mode
  - 📈 Market Research Mode

### 3. Quick Actions
When the chat is empty, you'll see example buttons to get started:
- Apple News
- Crypto Trends  
- Top Stocks
- Market Outlook

## Example Queries

### Market Research Mode
```
"What's the latest news about Tesla earnings?"
"Current Bitcoin price and market sentiment"
"Best performing tech stocks this week"
"Market outlook for renewable energy stocks"
```

### General Search Mode
```
"How does inflation affect stock markets?"
"Explain blockchain technology"
"What are the benefits of diversification?"
"Current economic indicators"
```

## Technical Implementation

### Components
- **`ChatBot`**: Main chatbot component with UI and logic
- **`WebSearchService`**: API service for web search endpoints
- **Enhanced Types**: Support for web search metadata

### API Integration
- **POST `/api/web-search`**: General web search
- **POST `/api/market-research`**: Financial-focused search
- **GET `/api/web-search`**: Quick search via query parameter

### State Management
- Uses Zustand store for chat message persistence
- Messages include metadata for search results and errors
- Automatic scrolling and loading states

## UI Features

### Message Display
- **User messages**: Blue background, right-aligned
- **AI responses**: Gray background, left-aligned with AI icon
- **Web search responses**: Search icon indicator
- **Error messages**: Red border with error icon
- **Source count**: Shows number of web sources used

### Interactive Elements
- **Mode toggle**: Switch between search modes
- **Quick actions**: Pre-filled example queries
- **Loading states**: Animated dots during processing
- **Error handling**: Clear error messages and recovery

### Responsive Design
- **Standalone mode**: Full-screen layout on `/assistant`
- **Sidebar mode**: Collapsible sidebar on other pages
- **Mobile friendly**: Responsive design for all screen sizes

## Error Handling

The chatbot handles various error scenarios gracefully:

### Authentication Errors
- Prompts user to log in if not authenticated
- Clear messaging about authentication requirements

### API Errors
- Network connectivity issues
- Rate limiting from search APIs
- Google API key configuration problems

### User Experience
- Non-blocking error messages
- Ability to retry failed requests
- Fallback to basic responses when search fails

## Setup Requirements

### Backend
1. Google API key configured in environment
2. LangGraph service running
3. Web search endpoints available

### Frontend
1. Authentication system working
2. API service configured
3. Zustand store initialized

## Customization

### Styling
The chatbot uses Tailwind CSS classes and can be customized by modifying:
- Color schemes in the component
- Layout and spacing
- Animation and transitions

### Functionality
- Add new quick action buttons
- Modify search mode detection keywords
- Enhance message formatting
- Add new API endpoints

## Performance Considerations

### Optimization
- Messages are stored in local state (Zustand)
- API calls are debounced to prevent spam
- Loading states provide immediate feedback
- Error boundaries prevent crashes

### Scalability
- Stateless API design
- Efficient message storage
- Lazy loading of components
- Minimal re-renders

## Future Enhancements

### Planned Features
- Message history persistence
- Export chat conversations
- Voice input/output
- File upload support
- Integration with portfolio data
- Scheduled market updates
- Custom alert creation

### Technical Improvements
- WebSocket for real-time updates
- Caching for frequent queries
- Advanced error recovery
- Performance monitoring
- A/B testing framework

## Troubleshooting

### Common Issues

1. **"Please log in to use AI features"**
   - User needs to authenticate first
   - Check token validity

2. **"AI service currently unavailable"**
   - Backend configuration issue
   - Check Google API key setup

3. **Empty or poor responses**
   - Check internet connectivity
   - Verify search API availability
   - Try rephrasing the query

4. **Slow responses**
   - Normal for complex queries
   - Web search + AI processing takes time
   - Consider query simplification

### Debug Mode
Enable debug logging by checking browser console for:
- API request/response details
- Error stack traces
- Performance metrics
- State changes

## Support

For issues or questions:
1. Check browser console for errors
2. Verify backend service status
3. Test with simple queries first
4. Contact development team with specific error messages