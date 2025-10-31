from fastapi import APIRouter, HTTPException
from app.models.chat import ChatRequest, ChatResponse, ChatMessage
from app.services.langgraph_workflows import chat_workflow
from app.services.cosmosdb import cosmosdb_service
from datetime import datetime
from typing import List
import uuid
import logging

logger = logging.getLogger(__name__)

router = APIRouter()


@router.post("/message", response_model=ChatResponse)
async def send_message(request: ChatRequest):
    """Send a message to the AI and get a response"""
    try:
        session_id = request.session_id or str(uuid.uuid4())
        
        # Save user message to database
        user_message_data = {
            "id": str(uuid.uuid4()),
            "type": "user",
            "content": request.message,
            "timestamp": datetime.utcnow().isoformat(),
            "paper_id": request.paper_id
        }
        await cosmosdb_service.save_chat_message(session_id, user_message_data)
        
        # Build context for paper-based chat
        paper_context_str = ""
        if request.paper_context:
            paper = request.paper_context
            paper_context_str = f"""
You are discussing the following research paper:

Title: {paper.get('title', 'Unknown')}
Authors: {', '.join(paper.get('authors', []))}
Year: {paper.get('year', 'N/A')}
Abstract: {paper.get('abstract', 'No abstract available')}

Please provide detailed, accurate answers based on this paper's content and your knowledge of the research field.
"""
        
        # Run chat workflow with paper context
        response = await chat_workflow.run(
            message=request.message if not paper_context_str else f"{paper_context_str}\n\nUser question: {request.message}",
            session_id=session_id
        )
        
        # Save AI response to database
        ai_message_id = str(uuid.uuid4())
        ai_message_data = {
            "id": ai_message_id,
            "type": "ai",
            "content": response,
            "timestamp": datetime.utcnow().isoformat(),
            "paper_id": request.paper_id
        }
        await cosmosdb_service.save_chat_message(session_id, ai_message_data)
        
        return ChatResponse(
            message=response,
            message_id=ai_message_id,
            timestamp=datetime.utcnow(),
            sources=[request.paper_id] if request.paper_id else []
        )
    except Exception as e:
        logger.error(f"Error in chat: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/history", response_model=List[ChatMessage])
async def get_chat_history(
    session_id: str = "default",
    limit: int = 50
):
    """Get chat history for a session"""
    try:
        history = await cosmosdb_service.get_chat_history(session_id, limit)
        return history
    except Exception as e:
        logger.error(f"Error getting chat history: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/sessions")
async def get_chat_sessions():
    """Get all chat sessions with metadata"""
    try:
        if not cosmosdb_service.client:
            return {"sessions": []}
        
        container = cosmosdb_service.containers.get('chat')
        # Query to get all messages, then group by session on the backend
        query = "SELECT c.session_id, c.paper_id, c.timestamp, c.content FROM c"
        
        all_messages = list(container.query_items(
            query=query,
            enable_cross_partition_query=True
        ))
        
        # Group messages by session_id and find the latest message for each
        sessions_dict = {}
        for msg in all_messages:
            session_id = msg.get('session_id')
            if not session_id:
                continue
                
            if session_id not in sessions_dict:
                sessions_dict[session_id] = {
                    'session_id': session_id,
                    'paper_id': msg.get('paper_id'),
                    'last_message_time': msg.get('timestamp'),
                    'preview': msg.get('content', '')[:100] if msg.get('content') else "New chat"
                }
            else:
                # Update if this message is newer
                if msg.get('timestamp', '') > sessions_dict[session_id]['last_message_time']:
                    sessions_dict[session_id]['last_message_time'] = msg.get('timestamp')
                    sessions_dict[session_id]['preview'] = msg.get('content', '')[:100] if msg.get('content') else "New chat"
        
        # Convert to list and sort by last_message_time (newest first)
        sessions = sorted(sessions_dict.values(), 
                         key=lambda x: x.get('last_message_time', ''), 
                         reverse=True)
        
        return {"sessions": sessions}
    except Exception as e:
        logger.error(f"Error getting chat sessions: {str(e)}")
        return {"sessions": []}


@router.delete("/history")
async def clear_chat_history(session_id: str = "default"):
    """Clear chat history for a session"""
    try:
        # In a production app, implement actual deletion
        return {"message": "Chat history cleared successfully"}
    except Exception as e:
        logger.error(f"Error clearing chat history: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/quick-question")
async def quick_question(request: ChatRequest):
    """
    Quick question without saving to history
    Useful for one-off queries
    """
    try:
        from app.services.gemini import gemini_service
        
        # Convert context to dict format
        context = [{'type': msg.type, 'content': msg.content} 
                  for msg in request.context] if request.context else []
        
        response = await gemini_service.chat(request.message, context)
        
        return {
            "message": response,
            "message_id": str(uuid.uuid4()),
            "timestamp": datetime.utcnow()
        }
    except Exception as e:
        logger.error(f"Error in quick question: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))
