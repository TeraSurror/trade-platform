# LangGraph Web Search API

This module adds AI-powered web search capabilities to the trading platform using LangGraph and Google's Gemini models.

## Features

- **Web Search with AI**: Search the web and get AI-processed responses
- **Market Research**: Specialized endpoint for financial market research
- **LangGraph Workflow**: Uses a structured graph-based approach for processing
- **Google Gemini Integration**: Powered by Google's latest language models

## Setup

### 1. Install Dependencies

```bash
cd trade-backend
pip install -r requirements.txt
```

### 2. Get Google API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Copy the API key

### 3. Configure Environment

Create a `.env` file in the `trade-backend` directory:

```bash
cp .env.example .env
```

Edit `.env` and add your Google API key:

```
GOOGLE_API_KEY=your_actual_google_api_key_here
```

### 4. Test the Setup

Run the test script to verify everything works:

```bash
python test_langgraph.py
```

## API Endpoints

### 1. General Web Search

**POST** `/api/web-search`

```json
{
  "query": "What is the current price of Apple stock?"
}
```

**GET** `/api/web-search?q=your_search_query`

### 2. Market Research

**POST** `/api/market-research`

```json
{
  "query": "Tesla earnings report Q4 2024"
}
```

This endpoint enhances queries with financial context for better market-related results.

## Response Format

```json
{
  "query": "What is the current price of Apple stock?",
  "response": "Based on the latest information...",
  "search_results_count": 3,
  "timestamp": "2025-01-20T10:30:00",
  "error": null
}
```

## How It Works

The LangGraph workflow follows these steps:

1. **Search Web**: Queries DuckDuckGo API for relevant information
2. **Process Content**: Cleans and structures the search results
3. **Generate Response**: Uses Google's Gemini model to create an AI response

## Architecture

```
User Query → LangGraph Workflow → Web Search → Content Processing → AI Response
```

The system uses:

- **LangGraph**: For workflow orchestration
- **Google Gemini**: For AI-powered response generation
- **DuckDuckGo API**: For web search (no API key required)
- **FastAPI**: For REST API endpoints

## Usage Examples

### Python Client

```python
import requests

# Authenticate first
auth_response = requests.post("http://localhost:8000/auth/login", json={
    "email": "user@example.com",
    "password": "password"
})
token = auth_response.json()["access_token"]

# Search the web
headers = {"Authorization": f"Bearer {token}"}
response = requests.post(
    "http://localhost:8000/api/web-search",
    json={"query": "Latest Tesla stock news"},
    headers=headers
)
print(response.json())
```

### JavaScript/Frontend

```javascript
// After authentication
const searchResponse = await fetch("/api/web-search", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  },
  body: JSON.stringify({
    query: "Current cryptocurrency market trends",
  }),
});

const result = await searchResponse.json();
console.log(result.response);
```

## Error Handling

The API handles various error scenarios:

- **Missing API Key**: Returns configuration error
- **Search Failures**: Returns error with details
- **Rate Limiting**: Handled gracefully with error messages
- **Invalid Queries**: Processed and responded to appropriately

## Security

- All endpoints require authentication
- API keys are stored securely in environment variables
- No sensitive data is logged or exposed

## Limitations

- Uses DuckDuckGo API which may have rate limits
- Search results quality depends on query specificity
- Real-time financial data may not always be current

## Troubleshooting

### Common Issues

1. **"GOOGLE_API_KEY not found"**

   - Ensure `.env` file exists with correct API key
   - Restart the server after adding the key

2. **"Search API returned status 429"**

   - Rate limit exceeded, wait and try again
   - Consider implementing request throttling

3. **Empty search results**
   - Try more specific queries
   - Check if DuckDuckGo API is accessible

### Debug Mode

Set environment variable for detailed logging:

```bash
export FASTMCP_LOG_LEVEL=DEBUG
```

## Future Enhancements

- Add more search providers (Google, Bing)
- Implement caching for frequent queries
- Add sentiment analysis for market research
- Support for image and video search results
- Integration with real-time financial data APIs
