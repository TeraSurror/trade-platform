import os
from typing import Dict, Any, List, Optional
from datetime import datetime
import aiohttp

from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.messages import HumanMessage, SystemMessage, AIMessage
from langchain_core.prompts import ChatPromptTemplate
from langgraph.graph import StateGraph, END
from langgraph.graph.message import add_messages
from typing_extensions import TypedDict


class WebSearchState(TypedDict):
    """State for the web search graph"""
    messages: List[Any]
    query: str
    search_results: List[Dict[str, Any]]
    processed_content: str
    final_response: str
    error: Optional[str]


class LangGraphWebService:
    """Service for web information retrieval using LangGraph, SerpAPI, and Google models"""
    
    def __init__(self, google_api_key: str):
        self.google_api_key = google_api_key
        self.llm = ChatGoogleGenerativeAI(
            model="gemini-2.5-flash",
            google_api_key=google_api_key,
            temperature=0.1
        )
        self.graph = self._create_graph()
    
    def _create_graph(self) -> StateGraph:
        """Create the LangGraph workflow"""
        
        # Define the graph
        workflow = StateGraph(WebSearchState)
        
        # Add nodes
        workflow.add_node("search_web", self._search_web)
        workflow.add_node("process_content", self._process_content)
        workflow.add_node("generate_response", self._generate_response)
        
        # Define the flow
        workflow.set_entry_point("search_web")
        workflow.add_edge("search_web", "process_content")
        workflow.add_edge("process_content", "generate_response")
        workflow.add_edge("generate_response", END)
        
        return workflow.compile()
    
    async def _search_web(self, state: WebSearchState) -> WebSearchState:
        """Search the web using SerpAPI"""
        try:
            query = state["query"]
            serpapi_key = os.getenv("SERPAPI_KEY")
            
            if not serpapi_key:
                state["error"] = "SERPAPI_KEY environment variable is required"
                state["search_results"] = []
                return state
            
            # SerpAPI endpoint
            search_url = "https://serpapi.com/search"
            params = {
                "q": query,
                "api_key": serpapi_key,
                "engine": "google",
                "num": 5,  # Number of results
                "safe": "active"  # Safe search for professional use
            }
            
            async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=15)) as session:
                async with session.get(search_url, params=params, ssl=False) as response:
                    if response.status == 200:
                        data = await response.json()
                        search_results = []
                        
                        # Extract organic search results
                        for result in data.get("organic_results", []):
                            search_results.append({
                                "title": result.get("title", ""),
                                "content": result.get("snippet", ""),
                                "url": result.get("link", ""),
                                "source": "Google via SerpAPI"
                            })
                        
                        # Extract knowledge graph if available (great for financial entities)
                        knowledge_graph = data.get("knowledge_graph")
                        if knowledge_graph:
                            title = knowledge_graph.get("title", "")
                            description = knowledge_graph.get("description", "")
                            if title and description:
                                search_results.insert(0, {
                                    "title": f"Knowledge Graph: {title}",
                                    "content": description,
                                    "url": knowledge_graph.get("website", ""),
                                    "source": "Google Knowledge Graph"
                                })
                        
                        # Extract answer box if available (instant answers)
                        answer_box = data.get("answer_box")
                        if answer_box:
                            answer = answer_box.get("answer") or answer_box.get("snippet")
                            if answer:
                                search_results.insert(0, {
                                    "title": answer_box.get("title", "Direct Answer"),
                                    "content": answer,
                                    "url": answer_box.get("link", ""),
                                    "source": "Google Answer Box"
                                })
                        
                        # Extract featured snippet if available
                        featured_snippet = data.get("featured_snippet")
                        if featured_snippet:
                            search_results.insert(0, {
                                "title": featured_snippet.get("title", "Featured Snippet"),
                                "content": featured_snippet.get("snippet", ""),
                                "url": featured_snippet.get("link", ""),
                                "source": "Google Featured Snippet"
                            })
                        
                        # If no results found
                        if not search_results:
                            search_results.append({
                                "title": f"Search completed for: {query}",
                                "content": f"No specific results found for '{query}'. This might be a very specific or new query.",
                                "url": "",
                                "source": "SerpAPI"
                            })
                        
                        state["search_results"] = search_results
                        
                    else:
                        error_text = await response.text()
                        state["error"] = f"SerpAPI returned status {response.status}: {error_text}"
                        state["search_results"] = []
                        
        except Exception as e:
            state["error"] = f"Search failed: {str(e)}"
            state["search_results"] = []
        
        return state
    
    async def _process_content(self, state: WebSearchState) -> WebSearchState:
        """Process and clean the search results"""
        try:
            search_results = state.get("search_results", [])
            
            if not search_results:
                state["processed_content"] = "No search results found."
                return state
            
            # Combine and clean content
            processed_parts = []
            for i, result in enumerate(search_results[:5], 1):  # Limit to top 5 results
                title = result.get("title", "").strip()
                content = result.get("content", "").strip()
                source = result.get("source", "").strip()
                
                if content:
                    processed_parts.append(f"Result {i}:")
                    if title:
                        processed_parts.append(f"Title: {title}")
                    processed_parts.append(f"Content: {content}")
                    if source:
                        processed_parts.append(f"Source: {source}")
                    processed_parts.append("")  # Empty line for separation
            
            state["processed_content"] = "\n".join(processed_parts)
            
        except Exception as e:
            state["error"] = f"Content processing failed: {str(e)}"
            state["processed_content"] = ""
        
        return state
    
    async def _generate_response(self, state: WebSearchState) -> WebSearchState:
        """Generate final response using Google's LLM"""
        try:
            query = state["query"]
            content = state.get("processed_content", "")
            
            if state.get("error"):
                state["final_response"] = f"I encountered an error while searching: {state['error']}"
                return state
            
            if not content.strip():
                state["final_response"] = "I couldn't find relevant information for your query."
                return state
            
            # Create prompt for the LLM
            system_prompt = """You are a helpful AI assistant that provides accurate and concise information based on web search results. 

            Your task is to:
            1. Analyze the provided search results
            2. Extract the most relevant and accurate information
            3. Provide a clear, well-structured response in MARKDOWN format
            4. Include sources when possible
            5. If the information seems outdated or uncertain, mention it

            IMPORTANT: Format your response using proper markdown syntax:
            - Use **bold** for emphasis and important information
            - Use *italics* for secondary emphasis
            - Use ## for main section headers
            - Use ### for subsection headers
            - Use bullet points (-) for lists
            - Use numbered lists (1.) when showing steps or rankings
            - Use `code blocks` for technical terms, stock symbols, or data
            - Use > for important quotes, key insights, or warnings
            - Use tables when presenting structured data (prices, comparisons, etc.)
            - Use --- for horizontal dividers when separating sections
            - Use line breaks for better readability

            Example formatting for financial data:
            ## Market Analysis for `AAPL`
            
            **Current Status:** The stock is showing strong performance...
            
            ### Key Metrics
            - **Price:** `$150.25` (+2.3%)
            - **Volume:** `45.2M` shares
            - **Market Cap:** `$2.4T`
            
            > **Important:** This analysis is based on recent market data and should not be considered financial advice.

            Keep your response informative but concise, and make it visually appealing with proper markdown formatting."""
            
            user_prompt = f"""Based on the following search results, please answer this query: "{query}"

Search Results:
{content}

Please provide a comprehensive but concise answer based on this information."""
            
            messages = [
                SystemMessage(content=system_prompt),
                HumanMessage(content=user_prompt)
            ]
            
            # Generate response using Google's LLM
            response = await self.llm.ainvoke(messages)
            state["final_response"] = response.content
            
        except Exception as e:
            state["error"] = f"Response generation failed: {str(e)}"
            state["final_response"] = f"I encountered an error while generating the response: {str(e)}"
        
        return state
    
    async def search_and_respond(self, query: str) -> Dict[str, Any]:
        """Main method to search web and generate response"""
        try:
            # Initialize state
            initial_state = WebSearchState(
                messages=[],
                query=query,
                search_results=[],
                processed_content="",
                final_response="",
                error=None
            )
            
            # Run the graph
            result = await self.graph.ainvoke(initial_state)
            
            return {
                "query": query,
                "response": result["final_response"],
                "search_results_count": len(result.get("search_results", [])),
                "timestamp": datetime.now().isoformat(),
                "error": result.get("error")
            }
            
        except Exception as e:
            return {
                "query": query,
                "response": f"An unexpected error occurred: {str(e)}",
                "search_results_count": 0,
                "timestamp": datetime.now().isoformat(),
                "error": str(e)
            }


# Singleton instance
_web_service_instance = None

def get_web_service() -> LangGraphWebService:
    """Get or create the web service instance"""
    global _web_service_instance
    
    if _web_service_instance is None:
        google_api_key = os.getenv("GOOGLE_API_KEY")
        serpapi_key = os.getenv("SERPAPI_KEY")
        
        if not google_api_key:
            raise ValueError("GOOGLE_API_KEY environment variable is required")
        if not serpapi_key:
            raise ValueError("SERPAPI_KEY environment variable is required")
        
        _web_service_instance = LangGraphWebService(google_api_key)
    
    return _web_service_instance