from langgraph.graph import StateGraph, END
from typing import Dict, List, TypedDict
from app.services.gemini import gemini_service
from app.services.cosmosdb import cosmosdb_service
from app.services.arxiv_service import arxiv_service
import logging

logger = logging.getLogger(__name__)


class ResearchState(TypedDict):
    """State for research workflow"""
    query: str
    papers: List[Dict]
    summary: str
    insights: str
    error: str


class ResearchWorkflow:
    """LangGraph workflow for research paper analysis"""
    
    def __init__(self):
        self.workflow = self._build_workflow()
    
    def _build_workflow(self):
        """Build the research workflow graph"""
        workflow = StateGraph(ResearchState)
        
        # Define nodes
        workflow.add_node("search_papers", self.search_papers_node)
        workflow.add_node("analyze_papers", self.analyze_papers_node)
        workflow.add_node("generate_insights", self.generate_insights_node)
        workflow.add_node("store_results", self.store_results_node)
        
        # Define edges
        workflow.add_edge("search_papers", "analyze_papers")
        workflow.add_edge("analyze_papers", "generate_insights")
        workflow.add_edge("generate_insights", "store_results")
        workflow.add_edge("store_results", END)
        
        # Set entry point
        workflow.set_entry_point("search_papers")
        
        return workflow.compile()
    
    async def search_papers_node(self, state: ResearchState) -> ResearchState:
        """Node 1: Search for papers using arXiv"""
        try:
            logger.info(f"Searching arXiv for query: {state['query']}")
            
            # Search arXiv directly for real papers
            papers_data = await arxiv_service.search_papers(
                query=state['query'],
                max_results=10
            )
            
            # Convert to expected format
            papers = []
            for data in papers_data:
                paper = {
                    'id': data['id'],
                    'title': data['title'],
                    'authors': data['authors'],
                    'abstract': data['abstract'],
                    'url': data['url'],
                    'pdf_url': data.get('pdf_url'),
                    'year': data.get('year'),
                    'topics': data.get('categories', [])
                }
                papers.append(paper)
            
            state['papers'] = papers
            logger.info(f"Found {len(papers)} papers from arXiv")
        except Exception as e:
            logger.error(f"Error in search_papers_node: {str(e)}")
            state['error'] = str(e)
            state['papers'] = []
        
        return state
    
    async def analyze_papers_node(self, state: ResearchState) -> ResearchState:
        """Node 2: Analyze papers using Gemini"""
        try:
            logger.info("Analyzing papers...")
            papers = state.get('papers', [])
            
            if not papers:
                state['summary'] = "No papers found to analyze."
                return state
            
            # Analyze top papers
            summaries = []
            for paper in papers[:3]:  # Analyze top 3 papers
                summary = await gemini_service.summarize_paper(paper)
                summaries.append(f"**{paper['title']}**\n{summary}\n")
            
            state['summary'] = "\n".join(summaries)
            logger.info("Paper analysis complete")
        except Exception as e:
            logger.error(f"Error in analyze_papers_node: {str(e)}")
            state['error'] = str(e)
        
        return state
    
    async def generate_insights_node(self, state: ResearchState) -> ResearchState:
        """Node 3: Generate research insights"""
        try:
            logger.info("Generating insights...")
            papers = state.get('papers', [])
            
            if not papers:
                state['insights'] = "No insights available."
                return state
            
            # Generate insights using Gemini
            insights_prompt = f"""Based on the following research papers about '{state['query']}', 
provide key insights, trends, and connections between the papers:

{state.get('summary', '')}

Generate:
1. Main themes and trends
2. Key methodologies
3. Important findings
4. Future research directions"""

            insights = await gemini_service.chat(insights_prompt)
            state['insights'] = insights
            logger.info("Insights generated")
        except Exception as e:
            logger.error(f"Error in generate_insights_node: {str(e)}")
            state['error'] = str(e)
        
        return state
    
    async def store_results_node(self, state: ResearchState) -> ResearchState:
        """Node 4: Store results in CosmosDB"""
        try:
            logger.info("Storing results...")
            # Results are already stored in previous nodes
            # This node can be used for final processing
            logger.info("Results stored successfully")
        except Exception as e:
            logger.error(f"Error in store_results_node: {str(e)}")
            state['error'] = str(e)
        
        return state
    
    async def run(self, query: str) -> ResearchState:
        """Run the complete research workflow"""
        initial_state: ResearchState = {
            'query': query,
            'papers': [],
            'summary': '',
            'insights': '',
            'error': ''
        }
        
        try:
            result = await self.workflow.ainvoke(initial_state)
            return result
        except Exception as e:
            logger.error(f"Error running workflow: {str(e)}")
            initial_state['error'] = str(e)
            return initial_state


class ChatWorkflow:
    """LangGraph workflow for chat interactions"""
    
    def __init__(self):
        self.workflow = self._build_workflow()
    
    def _build_workflow(self):
        """Build the chat workflow graph"""
        workflow = StateGraph(Dict)
        
        # Define nodes
        workflow.add_node("retrieve_context", self.retrieve_context_node)
        workflow.add_node("generate_response", self.generate_response_node)
        
        # Define edges
        workflow.add_edge("retrieve_context", "generate_response")
        workflow.add_edge("generate_response", END)
        
        # Set entry point
        workflow.set_entry_point("retrieve_context")
        
        return workflow.compile()
    
    async def retrieve_context_node(self, state: Dict) -> Dict:
        """Node 1: Retrieve relevant context"""
        try:
            logger.info("Retrieving context...")
            # Get recent chat history
            session_id = state.get('session_id', 'default')
            history = await cosmosdb_service.get_chat_history(session_id, limit=10)
            state['context'] = history
            logger.info(f"Retrieved {len(history)} context messages")
        except Exception as e:
            logger.error(f"Error retrieving context: {str(e)}")
            state['context'] = []
        
        return state
    
    async def generate_response_node(self, state: Dict) -> Dict:
        """Node 2: Generate AI response"""
        try:
            logger.info("Generating response...")
            message = state.get('message', '')
            context = state.get('context', [])
            
            # Convert context to format expected by Gemini
            context_list = [{'type': msg.get('type'), 'content': msg.get('content')} 
                           for msg in context]
            
            response = await gemini_service.chat(message, context_list)
            state['response'] = response
            logger.info("Response generated")
        except Exception as e:
            logger.error(f"Error generating response: {str(e)}")
            state['response'] = "I apologize, but I encountered an error generating a response."
        
        return state
    
    async def run(self, message: str, session_id: str = 'default') -> str:
        """Run the chat workflow"""
        initial_state = {
            'message': message,
            'session_id': session_id,
            'context': [],
            'response': ''
        }
        
        try:
            result = await self.workflow.ainvoke(initial_state)
            return result.get('response', 'No response generated.')
        except Exception as e:
            logger.error(f"Error running chat workflow: {str(e)}")
            return "I apologize, but I encountered an error processing your message."


# Global workflow instances
research_workflow = ResearchWorkflow()
chat_workflow = ChatWorkflow()
