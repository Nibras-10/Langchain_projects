from langchain_google_genai import ChatGoogleGenerativeAI
from langchain.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain.schema import HumanMessage, AIMessage, SystemMessage
from app.config import settings
from typing import List, Dict
import logging

logger = logging.getLogger(__name__)


class GeminiService:
    """Service for interacting with Gemini API through LangChain"""
    
    def __init__(self):
        self.api_key = settings.gemini_api_key
        self.model_name = settings.model_name
        self.llm = None
        self._initialize_llm()
    
    def _initialize_llm(self):
        """Initialize the Gemini LLM"""
        try:
            if self.api_key and self.api_key != "your_gemini_api_key_here":
                self.llm = ChatGoogleGenerativeAI(
                    model=self.model_name,
                    google_api_key=self.api_key,
                    temperature=settings.temperature,
                    max_tokens=settings.max_tokens,
                )
                logger.info(f"Gemini LLM initialized with model: {self.model_name}")
            else:
                logger.warning("Gemini API key not configured. Using mock responses.")
        except Exception as e:
            logger.error(f"Failed to initialize Gemini LLM: {str(e)}")
            self.llm = None
    
    async def chat(self, message: str, context: List[Dict] = None) -> str:
        """
        Send a chat message to Gemini and get a response
        
        Args:
            message: User's message
            context: Previous conversation context
            
        Returns:
            AI response string
        """
        if not self.llm:
            return self._get_mock_response(message)
        
        try:
            # Build conversation history
            messages = []
            
            # Add system message
            messages.append(SystemMessage(content="""You are an expert AI research assistant. 
Your role is to help researchers find, understand, and analyze research papers.
Provide clear, concise, and accurate information. When discussing papers, 
include key findings, methodologies, and implications."""))
            
            # Add conversation context
            if context:
                for msg in context[-5:]:  # Last 5 messages for context
                    if msg.get('type') == 'user':
                        messages.append(HumanMessage(content=msg.get('content')))
                    elif msg.get('type') == 'ai':
                        messages.append(AIMessage(content=msg.get('content')))
            
            # Add current message
            messages.append(HumanMessage(content=message))
            
            # Get response from Gemini
            response = await self.llm.ainvoke(messages)
            return response.content
            
        except Exception as e:
            logger.error(f"Error in Gemini chat: {str(e)}")
            return f"I apologize, but I encountered an error: {str(e)}"
    
    async def summarize_paper(self, paper_data: Dict) -> str:
        """
        Generate a summary of a research paper
        
        Args:
            paper_data: Dictionary containing paper information
            
        Returns:
            Summary string
        """
        if not self.llm:
            return self._get_mock_summary(paper_data.get('title', 'Unknown Paper'))
        
        try:
            prompt = f"""Summarize the following research paper:

Title: {paper_data.get('title', 'N/A')}
Authors: {paper_data.get('authors', 'N/A')}
Year: {paper_data.get('year', 'N/A')}
Abstract: {paper_data.get('abstract', 'Abstract not available')}

Provide a concise summary covering:
1. Main research question or problem
2. Key methodology
3. Major findings
4. Significance and impact

Keep the summary clear and under 200 words."""

            response = await self.llm.ainvoke([HumanMessage(content=prompt)])
            return response.content
            
        except Exception as e:
            logger.error(f"Error summarizing paper: {str(e)}")
            return "Summary generation failed. Please try again."
    
    async def answer_research_question(self, question: str, papers_context: List[Dict] = None) -> str:
        """
        Answer a research question using provided paper context
        
        Args:
            question: Research question
            papers_context: List of relevant papers
            
        Returns:
            Answer string
        """
        if not self.llm:
            return self._get_mock_research_answer(question)
        
        try:
            context_str = ""
            if papers_context:
                context_str = "\n\nRelevant Papers:\n"
                for i, paper in enumerate(papers_context[:3], 1):
                    context_str += f"{i}. {paper.get('title')} by {paper.get('authors')} ({paper.get('year')})\n"
                    context_str += f"   Summary: {paper.get('summary', 'N/A')}\n\n"
            
            prompt = f"""Answer the following research question based on the provided context:

Question: {question}
{context_str}

Provide a comprehensive answer that:
1. Directly addresses the question
2. References relevant papers if provided
3. Explains key concepts clearly
4. Suggests areas for further research if applicable"""

            response = await self.llm.ainvoke([HumanMessage(content=prompt)])
            return response.content
            
        except Exception as e:
            logger.error(f"Error answering research question: {str(e)}")
            return "I encountered an error processing your question. Please try again."
    
    def _get_mock_response(self, message: str) -> str:
        """Mock response when API key is not configured"""
        return f"""I received your message: "{message}"

⚠️ **Backend is running in DEMO mode** - Please configure your Gemini API key in the settings page or .env file to get real AI responses.

To get your Gemini API key:
1. Visit https://makersuite.google.com/app/apikey
2. Create a new API key
3. Add it to the Settings page or backend/.env file

Once configured, I'll be able to provide real research assistance!"""
    
    def _get_mock_summary(self, title: str) -> str:
        """Mock summary when API key is not configured"""
        return f"""Summary for "{title}":

⚠️ **Demo Mode** - Gemini API key not configured.

To generate real summaries, please add your Gemini API key in the Settings page.

This paper summary would include:
• Main research objectives
• Methodology and approach
• Key findings and results
• Impact on the field"""
    
    def _get_mock_research_answer(self, question: str) -> str:
        """Mock research answer when API key is not configured"""
        return f"""Regarding your question: "{question}"

⚠️ **Demo Mode** - Please configure Gemini API key for real AI-powered answers.

With a valid API key, I can:
• Analyze research papers in depth
• Compare methodologies across studies
• Explain complex concepts clearly
• Suggest relevant papers and resources

Configure your API key in Settings to unlock full functionality!"""


# Global service instance
gemini_service = GeminiService()
